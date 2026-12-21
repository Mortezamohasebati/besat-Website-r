import { describe, expect, it } from "vitest";
import { toPublicTourMediaUrl } from "@/lib/virtual-tour/public-media-url";

describe("toPublicTourMediaUrl", () => {
  it("re-roots Docker-internal backend media URLs on the public site origin", () => {
    expect(
      toPublicTourMediaUrl(
        "http://backend:8000/media/virtual-tour/panoramas/scene.jpg?version=2",
        "https://besat.example/",
      ),
    ).toBe("https://besat.example/media/virtual-tour/panoramas/scene.jpg?version=2");
  });

  it("keeps media URLs same-origin when no public site URL is configured", () => {
    expect(toPublicTourMediaUrl("http://backend:8000/media/panorama.jpg")).toBe(
      "/media/panorama.jpg",
    );
  });

  it("keeps a safe relative media path same-origin", () => {
    expect(toPublicTourMediaUrl("/media/panorama.jpg", "https://besat.example")).toBe(
      "/media/panorama.jpg",
    );
  });

  it("uses the actual browser origin for Docker-hosted media in the lobby", () => {
    expect(toPublicTourMediaUrl("http://backend:8000/media/panorama.jpg", "http://127.0.0.1:3000")).toBe(
      "http://127.0.0.1:3000/media/panorama.jpg",
    );
  });

  it("preserves an explicitly configured external HTTP(S) storage URL", () => {
    expect(toPublicTourMediaUrl("https://cdn.example/panorama.jpg", "https://besat.example")).toBe(
      "https://cdn.example/panorama.jpg",
    );
  });

  it("does not rewrite an external CDN just because its path starts with /media/", () => {
    expect(toPublicTourMediaUrl("https://cdn.example/media/panorama.jpg", "https://besat.example")).toBe(
      "https://cdn.example/media/panorama.jpg",
    );
  });

  it.each(["/media/../secret.jpg", "/media/a/../../secret.jpg", "/media/%2e%2e/secret.jpg", "/media/%2e%2e%2fsecret.jpg"])(
    "rejects media paths with traversal segments (%s)",
    (value) => {
      expect(toPublicTourMediaUrl(value, "https://besat.example")).toBeUndefined();
    },
  );

  it.each(["", "   ", "javascript:alert(1)", "data:image/png;base64,abc", "http://[invalid"])
    ("rejects empty, malformed, or non-HTTP media URLs (%s)", (value) => {
      expect(toPublicTourMediaUrl(value, "https://besat.example")).toBeUndefined();
    });
});
