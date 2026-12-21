import { isSafeExternalHttpUrl, isSafeRelativePath } from "@/lib/url-safety";

const INTERNAL_MEDIA_HOSTS = new Set(["backend", "localhost", "127.0.0.1"]);

/**
 * Convert a Django absolute media URL (often serialized with the Docker-only
 * host, e.g. http://backend:8000/media/...) into a same-origin public URL.
 * The Next.js /media rewrite proxies this path to Django, so the browser never
 * needs to resolve the private Compose hostname. External storage URLs remain
 * untouched, including CDNs that happen to use a /media/ path prefix.
 */
export function toPublicTourMediaUrl(
  value: string | null | undefined,
  siteUrl?: string | null,
): string | undefined {
  if (!value?.trim()) return undefined;
  const candidate = value.trim();

  // A safe relative media path is already same-origin and does not need an
  // absolute origin, which also keeps local development working when the
  // public site URL is not configured.
  if (isSafeRelativePath(candidate)) {
    if (!candidate.startsWith("/media/")) return undefined;

    // A same-origin path can still escape the media namespace through dot
    // segments. Check the decoded path before handing it to the browser or
    // the Next.js rewrite (which may normalize those segments differently).
    const rawPath = candidate.split(/[?#]/, 1)[0];
    try {
      const decodedPath = decodeURIComponent(rawPath);
      if (
        decodedPath.includes("\\") ||
        decodedPath.split("/").some((segment) => segment === "." || segment === "..")
      ) {
        return undefined;
      }
    } catch {
      return undefined;
    }

    return candidate;
  }
  if (!isSafeExternalHttpUrl(candidate)) return undefined;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return undefined;
  }

  if (!parsed.pathname.startsWith("/media/")) return parsed.toString();

  let publicOrigin: string | null = null;
  let publicHostname: string | null = null;
  if (siteUrl?.trim()) {
    try {
      const configured = new URL(siteUrl.trim());
      if (configured.protocol !== "http:" && configured.protocol !== "https:") return undefined;
      publicOrigin = configured.origin;
      publicHostname = configured.hostname.toLowerCase();
    } catch {
      return undefined;
    }
  }

  const hostname = parsed.hostname.toLowerCase();
  const isOwnMediaHost = INTERNAL_MEDIA_HOSTS.has(hostname) || hostname === publicHostname;
  if (!isOwnMediaHost) return parsed.toString();

  const mediaPath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
  return publicOrigin ? `${publicOrigin}${mediaPath}` : mediaPath;
}
