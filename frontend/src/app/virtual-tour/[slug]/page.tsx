import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PanoramaViewer } from "@/components/virtual-tour/panorama-viewer";
import { SceneShareButton } from "@/components/virtual-tour/scene-share-button";
import type { TourSceneDetail } from "@/types/virtual-tour";
import { toPublicTourMediaUrl } from "@/lib/virtual-tour/public-media-url";

// Public, shareable page for one virtual-tour scene. It only ever reads the
// PUBLIC endpoints (/api/virtual-tour/scenes/), which return published scenes
// only, so draft / waiting-review / approved scenes 404 here for everyone.

type PageProps = { params: Promise<{ slug: string }> };

type DoorList = { results?: Array<{ slug: string }> };
type PublicScene = TourSceneDetail & {
  unit?: { title: string } | null;
  department?: { title: string } | null;
  door_key?: string | null;
};

function backendApiUrl(): string | null {
  const url = process.env.BESAT_BACKEND_API_URL?.trim();
  if (!url || url.startsWith("mock://")) return null;
  return url.replace(/\/+$/, "");
}

function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { next: { revalidate: 60 } });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function loadScene(slug: string): Promise<PublicScene | null> {
  const api = backendApiUrl();
  if (!api) return null;
  return fetchJson<PublicScene>(`${api}/virtual-tour/scenes/${encodeURIComponent(slug)}/`);
}

/** The scene plus its published siblings in the same door, so hotspots can jump between rooms. */
async function loadDoorScenes(scene: PublicScene): Promise<PublicScene[]> {
  const api = backendApiUrl();
  if (!api || !scene.door_key) return [scene];

  const list = await fetchJson<DoorList>(
    `${api}/virtual-tour/scenes/?door=${encodeURIComponent(scene.door_key)}&page_size=100`,
  );
  const siblingSlugs = (list?.results ?? []).map((item) => item.slug).filter((slug) => slug !== scene.slug);
  const siblings = await Promise.all(siblingSlugs.map((slug) => loadScene(slug)));
  return [scene, ...siblings.filter((item): item is PublicScene => item !== null)];
}

/** Normalize uploaded media URLs for both metadata and the actual panorama viewer. */
function toPublicUrl(value: string | null | undefined): string | undefined {
  return toPublicTourMediaUrl(value, process.env.NEXT_PUBLIC_SITE_URL);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const scene = await loadScene(slug);
  if (!scene) return { title: "تور مجازی | مجتمع آموزشی بعثت", robots: { index: false } };

  const place = scene.unit?.title ?? scene.department?.title;
  const title = `${scene.title}${place ? ` – ${place}` : ""} | تور مجازی بعثت`;
  const description = scene.description?.trim() || `بازدید ۳۶۰ درجه از ${scene.title} در مجتمع آموزشی بعثت`;
  const image = toPublicUrl(scene.thumbnail ?? scene.panorama);
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  const path = `/virtual-tour/${encodeURIComponent(scene.slug)}`;

  return {
    title,
    description,
    alternates: site ? { canonical: `${site}${path}` } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "fa_IR",
      siteName: "مجتمع آموزشی بعثت",
      url: site ? `${site}${path}` : undefined,
      images: image ? [{ url: image, alt: scene.title }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PublicTourScenePage({ params }: PageProps) {
  const slug = decodeSlug((await params).slug);
  const scene = await loadScene(slug);
  if (!scene) notFound();
  const primaryPanorama = toPublicUrl(scene.panorama);
  if (!primaryPanorama) notFound();

  const scenes = await loadDoorScenes(scene);
  // The public endpoint serializes FileField URLs using Django's request host.
  // In Compose that host may be `backend:8000`, which is only resolvable from
  // inside the Docker network. The browser must request the same-origin
  // /media path so Next.js can proxy it through the configured backend rewrite.
  const publicScenes = scenes.map((item) => ({
    ...item,
    panorama: toPublicUrl(item.panorama) ?? null,
    thumbnail: toPublicUrl(item.thumbnail) ?? null,
  }));
  const place = scene.unit?.title ?? scene.department?.title;

  return (
    <div dir="rtl" className="relative min-h-dvh bg-[#06182d] text-white">
      <div className="h-dvh w-full">
        <PanoramaViewer scenes={publicScenes} title={scene.title} initialSceneSlug={scene.slug} />
      </div>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex flex-wrap items-start justify-between gap-3 p-5 sm:p-8">
        <div className="pointer-events-auto flex flex-col items-start gap-3">
          <Link
            href="/virtual-tour"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/16 bg-[#06182d]/76 px-4 text-xs font-bold text-white shadow-xl backdrop-blur-xl transition hover:bg-[#143c63]"
          >
            تور مجازی بعثت
          </Link>
          <h1 className="rounded-xl bg-[#06182d]/60 px-4 py-2 text-sm font-black backdrop-blur-md">
            {scene.title}
            {place ? <span className="mr-2 font-medium text-white/70">{place}</span> : null}
          </h1>
        </div>
        <div className="pointer-events-auto">
          <SceneShareButton path={`/virtual-tour/${encodeURIComponent(scene.slug)}`} title={scene.title} />
        </div>
      </header>
    </div>
  );
}
