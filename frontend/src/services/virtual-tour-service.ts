import { apiRequest } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";
import type { ApiListResponse } from "@/types/api";
import type { TourDoorType, TourScene, TourSceneDetail } from "@/types/virtual-tour";
import { toPublicTourMediaUrl } from "@/lib/virtual-tour/public-media-url";

export async function getPublicTourDoorScenes(
  doorType: TourDoorType,
  slug: string,
): Promise<TourSceneDetail[]> {
  const list = await apiRequest<ApiListResponse<TourScene>>(
    `${apiEndpoints.virtualTourScenes}?door=${doorType}:${encodeURIComponent(slug)}`,
  );
  if (list.results.length === 0) return [];

  const details = await Promise.all(
    list.results.map((scene) =>
      apiRequest<TourSceneDetail>(`${apiEndpoints.virtualTourScenes}${scene.slug}/`),
    ),
  );

  // The BFF deliberately does not ask Django to trust forwarded Host headers
  // in this topology. Consequently Django may serialize uploaded files as
  // http://backend:8000/media/...; that hostname is Docker-internal and cannot
  // be resolved by a visitor's browser. Normalize at the service boundary so
  // every caller (including the lobby's Pannellum viewer) receives a usable URL.
  const siteOrigin = typeof window !== "undefined" ? window.location.origin : undefined;
  return details.map((scene) => ({
    ...scene,
    panorama: toPublicTourMediaUrl(scene.panorama, siteOrigin) ?? null,
    thumbnail: toPublicTourMediaUrl(scene.thumbnail, siteOrigin) ?? null,
  }));
}
