import { NextResponse, type NextRequest } from "next/server";
import { isUnavailablePublicUrl, unavailableMessage } from "@/lib/unavailable-sections";

export function proxy(request: NextRequest) {
  if (isUnavailablePublicUrl(request.nextUrl)) {
    return new NextResponse(unavailableMessage, {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/about/:path*", "/news/:path*", "/gallery/:path*", "/virtual-tour/:path*", "/shop/checkout/:path*", "/shop/payment/:path*", "/units/:path*"],
};
