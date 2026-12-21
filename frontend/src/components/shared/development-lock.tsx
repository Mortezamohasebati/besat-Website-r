import type { ReactNode } from "react";
import { LockKeyhole } from "lucide-react";

export function DevelopmentLock({ children, label = "این بخش در حال به‌روزرسانی است" }: { children: ReactNode; label?: string }) {
  return (
    <div className="relative flex min-h-[24rem] cursor-not-allowed items-center justify-center overflow-hidden rounded-3xl border border-sky-200 bg-slate-50 p-5" aria-disabled="true">
      <div className="pointer-events-none absolute inset-[-30%] rotate-[-18deg] bg-[repeating-linear-gradient(135deg,transparent_0,transparent_22px,rgba(14,165,233,.09)_23px,rgba(14,165,233,.09)_25px)]" />
      <div className="relative rounded-2xl border border-sky-200 bg-white px-6 py-5 text-center shadow-xl">
        <div className="flex items-center justify-center gap-2 text-sm font-black text-sky-900"><LockKeyhole className="size-5 text-sky-600" />{label}</div>
        <p className="mt-2 text-xs font-bold text-slate-500">پس از تکمیل به‌روزرسانی دوباره فعال می‌شود.</p>
      </div>
    </div>
  );
}
