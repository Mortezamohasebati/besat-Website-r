"use client";
/* eslint-disable @next/next/no-img-element -- CMS media URLs are validated at runtime. */

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getAboutInfo } from "@/services/public-content-service";
import { safePublicMediaUrl } from "@/lib/media/safe-url";
import { Container } from "@/components/shared/container";
import type { AboutInfo } from "@/types/public-content";

export function AboutContentFixed() {
  const [data, setData] = useState<AboutInfo | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const load = useCallback(async () => {
    setStatus("loading");
    try {
      setData(await getAboutInfo());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  if (status === "loading") return <main dir="rtl" role="status" className="min-h-[40vh] bg-site-canvas py-20 text-center text-site-ink-strong">در حال بارگذاری درباره ما…</main>;
  if (status === "error") return <main dir="rtl" className="min-h-[40vh] bg-site-canvas py-20 text-center"><p role="alert">دریافت اطلاعات درباره ما انجام نشد.</p><button type="button" onClick={() => void load()} className="mt-5 rounded-xl bg-site-inverse px-6 py-3 text-white">تلاش دوباره</button></main>;
  if (!data || ![data.title, data.description, data.history, data.mission, data.image, data.video_url, data.values?.length, data.goals?.length].some(Boolean)) return <main dir="rtl" className="min-h-[40vh] bg-site-canvas py-20 text-center text-site-ink-strong">هنوز محتوایی برای صفحه درباره ما منتشر نشده است.</main>;

  const image = safePublicMediaUrl(data.image);
  const video = safePublicMediaUrl(data.video_url);
  return <main dir="rtl" className="overflow-hidden bg-site-canvas text-site-ink-strong">
    <section className="border-b border-site-line bg-[linear-gradient(135deg,#f8fbfd,#fff6e8)]"><Container className="grid gap-10 py-14 lg:grid-cols-2 lg:items-center lg:py-24">
      <div><p className="mb-4 text-sm font-bold text-site-accent-strong">درباره مجتمع آموزشی بعثت</p><h1 className="text-3xl font-black leading-[1.4] sm:text-5xl">{data.title || "درباره ما"}</h1>{data.description && <p className="mt-6 whitespace-pre-line text-base leading-9 text-slate-600">{data.description}</p>}<div className="mt-8 flex flex-wrap gap-4"><Link href="/units" className="rounded-xl bg-site-inverse px-5 py-3 text-sm font-bold text-white">واحدهای آموزشی</Link><Link href="/contact" className="rounded-xl border border-site-line px-5 py-3 text-sm font-bold">ارتباط با ما</Link></div></div>
      {image && <img src={image} alt={data.title || "مجتمع آموزشی بعثت"} onError={(event) => { event.currentTarget.hidden = true; }} className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl" />}
    </Container></section>
    {data.history && <section className="bg-white"><Container className="py-14"><h2 className="text-2xl font-black">تاریخچه</h2><p className="mt-5 whitespace-pre-line leading-9 text-slate-600">{data.history}</p></Container></section>}
    {data.mission && <section><Container className="py-14"><h2 className="text-2xl font-black">مأموریت ما</h2><p className="mt-5 whitespace-pre-line leading-9 text-slate-600">{data.mission}</p></Container></section>}
    {([...[data.values?.length ? { title: "ارزش‌های ما", items: data.values } : null, data.goals?.length ? { title: "اهداف ما", items: data.goals } : null]].filter((section): section is { title: string; items: string[] } => section !== null)).map((section) => <section key={section.title} className="border-t border-site-line bg-white"><Container className="py-14"><h2 className="text-2xl font-black">{section.title}</h2><ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{section.items.map((item, index) => <li key={`${index}-${item}`} className="rounded-2xl border border-site-line bg-site-canvas p-5 leading-8">{item}</li>)}</ul></Container></section>)}
    {video && <section><Container className="py-14"><h2 className="text-2xl font-black">{data.video_title || "ویدئوی معرفی"}</h2>{data.video_description && <p className="my-5 leading-8">{data.video_description}</p>}<video controls preload="none" poster={safePublicMediaUrl(data.video_poster_url) || undefined} src={video} className="mt-6 aspect-video w-full max-w-4xl rounded-2xl bg-black" aria-label={data.video_title || "ویدئوی معرفی"} />{data.video_caption && <p className="mt-3 text-sm text-slate-600">{data.video_caption}</p>}</Container></section>}
  </main>;
}
