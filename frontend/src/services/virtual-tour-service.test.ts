import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiRequestMock } = vi.hoisted(() => ({ apiRequestMock: vi.fn() }));

vi.mock("@/lib/api/client", () => ({ apiRequest: apiRequestMock }));

import { getPublicTourDoorScenes } from "@/services/virtual-tour-service";

const scene = {
  id: 15,
  title: "کلاس آزمایشی",
  slug: "test-class",
  description: null,
  panorama: "http://backend:8000/media/virtual-tour/panoramas/class.jpg",
  thumbnail: "http://backend:8000/media/virtual-tour/thumbnails/class.jpg",
  unit: { id: 1, title: "واحد آزمایشی", slug: "unit-test" },
  department: null,
  door_key: "unit:unit-test",
  initial_yaw: 0,
  initial_pitch: 0,
  initial_hfov: 105,
  is_default: true,
  status: "published" as const,
  is_published: true,
  is_active: true,
  order: 0,
  hotspots: [],
};

beforeEach(() => {
  apiRequestMock.mockReset();
  vi.stubGlobal("window", { location: { origin: "https://besat.example" } });
  apiRequestMock.mockImplementation((path: string) => {
    if (path.startsWith("virtual-tour/scenes/?door=")) {
      return Promise.resolve({ results: [{ slug: scene.slug }] });
    }
    return Promise.resolve(scene);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getPublicTourDoorScenes media URL normalization", () => {
  it("converts Docker-only panorama and thumbnail hosts to the browser origin", async () => {
    const scenes = await getPublicTourDoorScenes("unit", "unit-test");

    expect(scenes).toHaveLength(1);
    expect(scenes[0].panorama).toBe("https://besat.example/media/virtual-tour/panoramas/class.jpg");
    expect(scenes[0].thumbnail).toBe("https://besat.example/media/virtual-tour/thumbnails/class.jpg");
  });

  it("does not change a CDN URL whose path happens to begin with /media/", async () => {
    apiRequestMock.mockImplementation((path: string) => {
      if (path.startsWith("virtual-tour/scenes/?door=")) {
        return Promise.resolve({ results: [{ slug: scene.slug }] });
      }
      return Promise.resolve({
        ...scene,
        panorama: "https://cdn.example/media/remote-panorama.jpg",
      });
    });

    const scenes = await getPublicTourDoorScenes("unit", "unit-test");
    expect(scenes[0].panorama).toBe("https://cdn.example/media/remote-panorama.jpg");
  });

  it("does not pass unsafe panorama URLs through to the viewer", async () => {
    apiRequestMock.mockImplementation((path: string) => {
      if (path.startsWith("virtual-tour/scenes/?door=")) {
        return Promise.resolve({ results: [{ slug: scene.slug }] });
      }
      return Promise.resolve({
        ...scene,
        panorama: "javascript:alert(1)",
        thumbnail: "//evil.example/track.jpg",
      });
    });

    const scenes = await getPublicTourDoorScenes("unit", "unit-test");
    expect(scenes[0].panorama).toBeNull();
    expect(scenes[0].thumbnail).toBeNull();
  });
});
