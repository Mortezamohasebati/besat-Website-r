import { Wrench } from "lucide-react";

export function DevelopmentNotice({ label = "این بخش در حال به‌روزرسانی است" }: { label?: string }) {
  return (
    <div role="status" className="mx-auto mb-5 flex w-full max-w-[112rem] items-center gap-3 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-right text-sm font-bold text-sky-900 shadow-sm">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white"><Wrench className="size-4" /></span>
      <span>{label}</span>
    </div>
  );
}
