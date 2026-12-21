import { afterEach, describe, expect, it, vi } from "vitest";
import { isExternalMediaUrl, safePublicMediaUrl } from "@/lib/media/safe-url";

describe("safePublicMediaUrl", () => {
  const originalLocation = window.location;

  afterEach(() => {
    vi.unstubAllEnvs();
    Object.defineProperty(window, "location", { configurable: true, value: originalLocation });
  });

  it("keeps safe same-origin relative media paths", () => {
    expect(safePublicMediaUrl("/media/news/cover.jpg")).toBe("/media/news/cover.jpg");
    expect(safePublicMediaUrl("/images/fallback.svg")).toBe("/images/fallback.svg");
  });

  it("rewrites Docker-internal backend media URLs to the current frontend origin", () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, origin: "https://besat.example.com" },
    });
    expect(safePublicMediaUrl("http://backend:8000/media/news/cover.jpg?size=large")).toBe(
      "https://besat.example.com/media/news/cover.jpg?size=large",
    );
  });

  it("rewrites stale localhost media URLs using the browser origin, not the build-time env", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://old.example.com");
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, origin: "https://current.example.com" },
    });
    expect(safePublicMediaUrl("http://localhost:3000/media/gallery/a.jpg")).toBe(
      "https://current.example.com/media/gallery/a.jpg",
    );
  });

  it("preserves a genuine external CDN URL, including a /media/ path", () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, origin: "https://besat.example.com" },
    });
    expect(safePublicMediaUrl("https://cdn.example.com/media/a.jpg")).toBe(
      "https://cdn.example.com/media/a.jpg",
    );
  });

  it.each([
    "",
    "   ",
    "javascript:alert(1)",
    "data:image/svg+xml,<svg/>",
    "file:///etc/passwd",
    "//evil.example/pixel.jpg",
    "/\\evil.example/pixel.jpg",
    "http:\\\\evil.example/pixel.jpg",
    "https://user:pass@cdn.example.com/media/a.jpg",
    "http://[invalid",
  ])("rejects unsafe URL input %s", (input) => {
    expect(safePublicMediaUrl(input)).toBeUndefined();
  });

  it.each([
    "/media/../secret.jpg",
    "/media/a/../../secret.jpg",
    "/media/%2e%2e/secret.jpg",
    "/media/%2e%2e%2fsecret.jpg",
    "/media/%252e%252e/secret.jpg",
    "/media/%5c%5cevil.example/a.jpg",
    "http://backend:8000/media/../secret.jpg",
    "https://cdn.example.com/media/a/../../secret.jpg",
  ])("rejects media traversal path %s", (input) => {
    expect(safePublicMediaUrl(input)).toBeUndefined();
  });
});

describe("isExternalMediaUrl", () => {
  const originalLocation = window.location;

  afterEach(() => {
    vi.unstubAllEnvs();
    Object.defineProperty(window, "location", { configurable: true, value: originalLocation });
  });

  it("identifies a safe CDN as external", () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, origin: "https://besat.example.com" },
    });
    expect(isExternalMediaUrl("https://cdn.example.com/photo.jpg")).toBe(true);
  });

  it("does not classify local, same-site, or unsafe URLs as external", () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...originalLocation, origin: "https://besat.example.com" },
    });
    expect(isExternalMediaUrl("/media/photo.jpg")).toBe(false);
    expect(isExternalMediaUrl("http://backend:8000/media/photo.jpg")).toBe(false);
    expect(isExternalMediaUrl("https://besat.example.com/media/photo.jpg")).toBe(false);
    expect(isExternalMediaUrl("//evil.example/photo.jpg")).toBe(false);
    expect(isExternalMediaUrl("javascript:alert(1)")).toBe(false);
  });
});
