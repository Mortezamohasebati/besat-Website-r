/** Public routes temporarily removed from the visitor experience. */
export const unavailablePublicPaths = [
  "/about",
  "/news",
  "/gallery",
  "/virtual-tour",
  "/shop/checkout",
  "/shop/payment",
] as const;

export function isUnavailablePublicPath(pathname: string): boolean {
  return unavailablePublicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function isUnavailablePublicUrl(url: URL): boolean {
  return isUnavailablePublicPath(url.pathname) ||
    (url.pathname === "/units" && ["news", "gallery"].includes(url.searchParams.get("tab") ?? ""));
}

export const unavailableMessage = "این بخش در حال به‌روزرسانی است.";
