import { isSafeExternalHttpUrl, isSafeRelativePath } from "@/lib/url-safety";

const INTERNAL_MEDIA_HOSTS = new Set([
  "backend",
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
]);

/**
 * Resolve the origin from which the current page is actually being served.
 * In the browser this deliberately wins over NEXT_PUBLIC_SITE_URL: that
 * variable is build-time inlined and can be stale when an image is rendered
 * behind a proxy, preview domain, or a different deployment hostname.
 */
function effectiveSiteOrigin(): string | undefined {
  if (typeof window !== "undefined") {
    const browserOrigin = window.location?.origin;
    if (browserOrigin && browserOrigin !== "null") {
      try {
        const parsed = new URL(browserOrigin);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          return parsed.origin;
        }
      } catch {
        // Fall through to the configured origin in non-standard runtimes.
      }
    }
  }

  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredOrigin) return undefined;

  try {
    const parsed = new URL(configuredOrigin);
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.username ||
      parsed.password ||
      (parsed.pathname !== "/" && parsed.pathname !== "") ||
      parsed.search ||
      parsed.hash
    ) {
      return undefined;
    }
    return parsed.origin;
  } catch {
    return undefined;
  }
}

/**
 * Reject media paths that could escape the /media namespace after URL or
 * proxy normalization. Decode repeatedly because a proxy/backend may decode
 * more than once; malformed escapes and backslashes fail closed.
 */
function hasUnsafeMediaPath(pathname: string): boolean {
  let decoded = pathname;
  for (let pass = 0; pass < 3; pass += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return true;
    }
  }

  if (decoded.includes("\\") || /[\u0000-\u001f\u007f]/.test(decoded)) return true;
  return decoded.split("/").some((segment) => segment === "." || segment === "..");
}

function getSafeCandidate(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const candidate = value.trim();
  if (!candidate) return undefined;

  // Same-origin relative URLs are safe only after the shared WHATWG URL
  // parser check. This rejects protocol-relative and backslash-normalized
  // origin escapes instead of relying on startsWith("/").
  if (isSafeRelativePath(candidate)) {
    const pathname = candidate.split(/[?#]/, 1)[0];
    if (pathname.startsWith("/media/") && hasUnsafeMediaPath(pathname)) return undefined;
    return candidate;
  }

  if (!isSafeExternalHttpUrl(candidate)) return undefined;

  // Inspect the literal path before `new URL()` normalizes dot segments away.
  // Otherwise `https://backend/media/../secret` becomes `/secret` before the
  // traversal validator can see that it escaped the media directory.
  const rawAbsolutePath = candidate.match(/^https?:\/\/[^/?#]*(\/[^?#]*)?/i)?.[1] ?? "/";
  if (hasUnsafeMediaPath(rawAbsolutePath)) return undefined;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return undefined;
  }
  if (parsed.username || parsed.password) return undefined;
  if (parsed.pathname.startsWith("/media/") && hasUnsafeMediaPath(parsed.pathname)) {
    return undefined;
  }

  return parsed.toString();
}

/**
 * Sanitize a CMS/backend media URL and normalize backend-built /media URLs
 * to this frontend's public origin. Docker-only hosts such as `backend` and
 * stale localhost origins become same-origin /media paths, which Next.js
 * proxies to Django. Genuine external storage/CDN URLs are preserved.
 */
export function safePublicMediaUrl(
  value: string | null | undefined,
): string | undefined {
  const safe = getSafeCandidate(value);
  if (!safe) return undefined;

  // Keep same-origin relative paths as-is; Next's /media rewrite handles the
  // browser request without needing a build-time public origin.
  if (isSafeRelativePath(safe)) return safe;

  let parsed: URL;
  try {
    parsed = new URL(safe);
  } catch {
    return undefined;
  }

  // Only normalize media paths. Other absolute URLs (including external
  // links and CDN endpoints) must not be rewritten just because their host
  // differs from the frontend host.
  if (!parsed.pathname.startsWith("/media/")) return safe;

  const siteOrigin = effectiveSiteOrigin();
  const siteHostname = siteOrigin ? new URL(siteOrigin).hostname.toLowerCase() : undefined;
  const hostname = parsed.hostname.toLowerCase();
  const isFrontendMediaHost = INTERNAL_MEDIA_HOSTS.has(hostname) || hostname === siteHostname;
  if (!isFrontendMediaHost) return safe;

  const mediaPath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
  return siteOrigin ? `${siteOrigin}${mediaPath}` : mediaPath;
}

/** True only for a valid HTTP(S) URL hosted outside the current app/backend. */
export function isExternalMediaUrl(
  value: string | null | undefined,
): boolean {
  const safe = getSafeCandidate(value);
  if (!safe || isSafeRelativePath(safe)) return false;

  let parsed: URL;
  try {
    parsed = new URL(safe);
  } catch {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (INTERNAL_MEDIA_HOSTS.has(hostname)) return false;

  const siteOrigin = effectiveSiteOrigin();
  if (siteOrigin) {
    try {
      if (hostname === new URL(siteOrigin).hostname.toLowerCase()) return false;
    } catch {
      // Invalid configured/browser origin must not turn an URL into trusted.
    }
  }

  return true;
}
