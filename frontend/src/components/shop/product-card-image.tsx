"use client";

import { useState } from "react";
import { BookOpen, GraduationCap, MapPin } from "lucide-react";
import type { ProductListItem } from "@/types/shop";

type ProductCardImageProps = {
  src: string | null | undefined;
  productType: ProductListItem["product_type"];
};

export function ProductCardImage({ src, productType }: ProductCardImageProps) {
  const [hasError, setHasError] = useState(false);
  const ArtworkIcon = productType === "physical"
    ? BookOpen
    : productType === "online_course"
      ? GraduationCap
      : MapPin;

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-site-surface-muted">
      <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[linear-gradient(145deg,#eef3f6,#dce6ed)] text-site-ink-strong/55">
        <span className="flex size-14 items-center justify-center rounded-2xl border border-white/80 bg-white/75 shadow-sm">
          <ArtworkIcon className="size-7" />
        </span>
        <span className="text-xs font-bold">تصویر محصول موجود نیست</span>
      </div>
      {src && !hasError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setHasError(true)}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : null}
    </div>
  );
}
