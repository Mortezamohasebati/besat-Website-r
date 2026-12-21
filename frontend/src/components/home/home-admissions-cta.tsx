import Link from "next/link";

/**
 * Admissions call-to-action (public home). Static copy only: no data is
 * invented here. Both links point at routes that already exist.
 * Contrast: white on the teal-800 to teal-600 gradient >= 4.58:1,
 * navy on gold >= 6.1:1.
 */
export function HomeAdmissionsCta() {
  return (
    <section aria-labelledby="home-admissions-title" className="bg-site-canvas px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="relative mx-auto w-full max-w-[1400px] overflow-hidden rounded-hero bg-[linear-gradient(120deg,var(--color-teal-800),var(--color-teal-600))] px-6 py-12 text-white shadow-raised sm:px-12 sm:py-14">
        <span aria-hidden="true" className="pointer-events-none absolute -left-16 -top-20 size-64 rounded-full border border-white/15" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-24 size-72 rounded-full bg-white/[0.06]" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl text-right">
            <p className="mb-3 flex items-center gap-3 text-xs font-bold text-teal-100 sm:text-sm">
              <span className="h-px w-8 bg-teal-200" />
              پذیرش
            </p>
            <h2 id="home-admissions-title" className="text-2xl font-black leading-tight sm:text-4xl">پیش‌ثبت‌نام آنلاین</h2>
            <p className="mt-4 text-sm font-medium leading-8 text-white/90 sm:text-base">برای ثبت‌نام فرزندتان، فرم پیش‌ثبت‌نام آنلاین را تکمیل کنید.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/registration"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-site-accent px-7 text-sm font-bold text-site-ink-strong shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-site-accent-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 motion-reduce:transition-none"
            >
              شروع پیش‌ثبت‌نام
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/45 px-7 text-sm font-bold text-white transition duration-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 motion-reduce:transition-none"
            >
              آشنایی با مجتمع
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
