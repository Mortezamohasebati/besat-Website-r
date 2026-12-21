import { describe, expect, it } from "vitest";
import { isUnavailablePublicPath, isUnavailablePublicUrl } from "@/lib/unavailable-sections";

describe("unavailable public destinations", () => {
  it("blocks direct and nested visitor routes", () => {
    for (const route of ["/about", "/news/story", "/gallery", "/virtual-tour/room", "/shop/checkout", "/shop/payment/mock/1"]) {
      expect(isUnavailablePublicPath(route)).toBe(true);
    }
  });

  it("does not block dashboard or unrelated pages", () => {
    for (const route of ["/dashboard/admin/content", "/dashboard/admin/gallery", "/shop", "/about-us", "/"]) {
      expect(isUnavailablePublicPath(route)).toBe(false);
    }
  });
  it("blocks news and gallery tabs within unit pages", () => {
    expect(isUnavailablePublicUrl(new URL("https://besat.test/units?unit=one&tab=gallery"))).toBe(true);
    expect(isUnavailablePublicUrl(new URL("https://besat.test/units?unit=one&tab=news"))).toBe(true);
    expect(isUnavailablePublicUrl(new URL("https://besat.test/units?unit=one&tab=overview"))).toBe(false);
  });
});
