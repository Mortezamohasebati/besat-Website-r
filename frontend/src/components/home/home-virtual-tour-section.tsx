"use client";
/* eslint-disable @next/next/no-img-element -- virtual-tour media is runtime scene content. */

import { useState } from "react";

function PanoramaIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17M12 3c2.4 2.5 3.6 5.5 3.6 9S14.4 18.5 12 21M12 3C9.6 5.5 8.4 8.5 8.4 12s1.2 6.5 3.6 9" />
      <path d="m17.5 8.5 2.5 2.4-2.5 2.4M6.5 15.5 4 13.1l2.5-2.4" />
    </svg>
  );
}

export function HomeVirtualTourSection() {
  const [notice, setNotice] = useState(false);
  const enterTour = () => setNotice(true);

  return (
    <div
      data-opening={false}
      className="besat-tour-entry group relative isolate min-h-[520px] w-full overflow-hidden bg-site-inverse-deep text-white sm:min-h-[560px] lg:min-h-[600px]"
    >
      <img
        src="/images/official/units/unit-05.jpg"
        alt="فضای آموزشی مجتمع بعثت"
        loading="lazy"
        className="besat-tour-backdrop absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,16,31,.72),rgba(5,27,49,.4),rgba(3,16,31,.76))]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(229,178,94,.18),transparent_32%),linear-gradient(180deg,rgba(4,18,34,.42),transparent_48%,rgba(4,18,34,.58))]" />

      <div className="besat-tour-shutter besat-tour-shutter-top" aria-hidden="true">
        <span className="besat-tour-shutter-handle" />
      </div>
      <div className="besat-tour-shutter besat-tour-shutter-bottom" aria-hidden="true">
        <span className="besat-tour-shutter-handle" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-[520px] w-full max-w-[1100px] flex-col items-center justify-center px-5 py-28 text-center sm:min-h-[560px] lg:min-h-[600px]">
        <span className="besat-tour-orbit relative flex size-24 items-center justify-center rounded-full border border-white/45 bg-site-inverse-deep/58 shadow-[0_20px_70px_rgba(0,0,0,.35)] backdrop-blur-md sm:size-28">
          <span className="absolute inset-2 rounded-full border border-dashed border-site-line-accent/55" />
          <span className="text-2xl font-black sm:text-3xl" dir="ltr">360°</span>
        </span>
        <p className="mt-7 flex items-center gap-3 text-xs font-bold text-site-accent-on-dark sm:text-sm">
          <span className="h-px w-8 bg-site-accent-light" />
          یک قدم تا حضور در بعثت
          <span className="h-px w-8 bg-site-accent-light" />
        </p>
        <h2 className="mt-3 text-3xl font-black leading-[1.55] sm:text-4xl lg:text-[2.75rem]">تور مجازی واحدها و دپارتمان‌های بعثت</h2>
        <p className="mt-4 max-w-2xl text-sm font-medium leading-8 text-white/78 sm:text-base sm:leading-9">
          بازدید مجازی واحدها و دپارتمان‌ها پس از تکمیل تصاویر دوباره در دسترس خواهد بود.
        </p>
        <button
          type="button"
          onClick={enterTour}
          className="mt-7 inline-flex h-13 min-w-[190px] items-center justify-center gap-2.5 rounded-xl bg-site-accent px-7 text-sm font-bold text-site-ink-strong shadow-[0_18px_40px_rgba(226,174,91,.25)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.025] hover:bg-site-accent-hover disabled:cursor-wait"
        >
          <PanoramaIcon />
          <span className="line-through">ورود به تور مجازی</span>
        </button>
      </div>

      <div className="absolute bottom-7 left-7 z-10 hidden items-center gap-2 text-xs font-bold text-white/58 sm:flex" dir="ltr">
        <span className="size-1.5 animate-pulse rounded-full bg-site-accent" />
        INTERACTIVE 360 EXPERIENCE
      </div>
      {notice && <p role="status" className="relative z-20 mx-auto mb-6 w-fit rounded-xl bg-site-inverse px-6 py-3 text-white">این بخش در حال به‌روزرسانی است.</p>}
    </div>
  );
}
