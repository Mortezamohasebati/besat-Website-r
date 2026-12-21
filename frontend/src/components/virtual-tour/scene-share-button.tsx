"use client";

import { useEffect, useRef, useState } from "react";

type SceneShareButtonProps = {
  /** Site-relative path ("/virtual-tour/<slug>") or an absolute URL. */
  path: string;
  title: string;
  className?: string;
};

const DEFAULT_CLASS =
  "inline-flex h-11 items-center gap-2 rounded-xl border border-white/16 bg-[#06182d]/76 px-4 text-xs font-bold text-white shadow-xl backdrop-blur-xl transition hover:bg-[#143c63]";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path below
  }
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(field);
    return ok;
  } catch {
    return false;
  }
}

export function SceneShareButton({ path, title, className }: SceneShareButtonProps) {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function flash(text: string) {
    setMessage(text);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setMessage(null), 2600);
  }

  async function handleShare() {
    const url = new URL(path, window.location.origin).toString();

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: title, url });
        return;
      } catch (reason) {
        // The visitor closing the native share sheet is not an error.
        if (reason instanceof DOMException && reason.name === "AbortError") return;
      }
    }

    flash((await copyText(url)) ? "لینک کپی شد" : "کپی لینک انجام نشد؛ نشانی صفحه را دستی کپی کنید.");
  }

  return (
    <span className="inline-flex flex-col items-end gap-2">
      <button type="button" onClick={handleShare} className={className ?? DEFAULT_CLASS}>
        اشتراک‌گذاری / کپی لینک
      </button>
      <span role="status" aria-live="polite" className="min-h-5 text-xs font-bold text-white/85">
        {message}
      </span>
    </span>
  );
}
