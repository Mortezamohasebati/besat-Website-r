"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { isUnavailablePublicUrl, unavailableMessage } from "@/lib/unavailable-sections";

export function UnavailableNavigation({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState(false);
  function intercept(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as Element).closest("a[href]");
    if (!link || !(link instanceof HTMLAnchorElement)) return;
    if (link.origin !== window.location.origin || !isUnavailablePublicUrl(new URL(link.href))) return;
    event.preventDefault();
    event.stopPropagation();
    setNotice(true);
    window.setTimeout(() => setNotice(false), 4500);
  }
  return <div onClickCapture={intercept} className="besat-unavailable-nav contents">
    {children}
    {notice && <p role="status" className="fixed bottom-5 right-5 z-[100] rounded-xl border border-amber-300 bg-site-inverse px-6 py-4 text-sm font-bold text-white shadow-xl" dir="rtl">{unavailableMessage}</p>}
  </div>;
}
