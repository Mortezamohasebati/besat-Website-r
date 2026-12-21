import Link from "next/link";
import { Award, BookOpen, GraduationCap, MapPin, PackageX, Star, Users } from "lucide-react";
import { safePublicMediaUrl } from "@/lib/media/safe-url";
import { formatAmount } from "@/lib/shop/money";
import type { ProductListItem } from "@/types/shop";
import { ProductCardImage } from "@/components/shop/product-card-image";

function TypeBadge({ type }: { type: ProductListItem["product_type"] }) {
  const config = {
    physical: { label: "کتاب و کالا", icon: BookOpen, tone: "border-site-line-accent text-site-accent-strong" },
    online_course: { label: "دوره آنلاین", icon: GraduationCap, tone: "border-site-inverse text-site-ink-strong" },
    in_person_course: { label: "دوره حضوری", icon: MapPin, tone: "border-site-inverse text-site-ink-strong" },
  }[type];
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border-[1.5px] bg-white/95 px-3 py-1 text-xs font-bold shadow-[0_1px_2px_rgba(15,37,58,.12)] ${config.tone}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {config.label}
    </span>
  );
}

function AvailabilityNote({ product }: { product: ProductListItem }) {
  if (product.product_type === "physical" && product.physical_detail) {
    const { availability } = product.physical_detail;
    if (availability === "out_of_stock" || availability === "discontinued") {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
          <PackageX aria-hidden="true" className="size-3.5" />
          ناموجود
        </span>
      );
    }
    if (availability === "low_stock") {
      return <span className="text-xs font-bold text-amber-800">موجودی محدود</span>;
    }
    return null;
  }

  if (product.course_detail) {
    const { start_date, seats_left, enrollment_status } = product.course_detail;
    if (enrollment_status === "full") {
      return <span className="text-xs font-bold text-rose-600">ظرفیت تکمیل</span>;
    }
    if (seats_left !== null && seats_left <= 5) {
      // FE-A11Y-CONTRAST-SHOP-COURSE-001: text-amber-600 (#d97706) on white
      // measured 3.1858:1, below WCAG AA's 4.5:1. text-amber-800 is the
      // already-correct shade this exact component uses two lines above
      // for "موجودی محدود" (and product-detail-view.tsx's own low-seats
      // indicator) -- 7.09:1, comfortably passing.
      return <span className="text-xs font-bold text-amber-800">{seats_left} صندلی باقی‌مانده</span>;
    }
    if (start_date) {
      return (
        <span className="text-xs font-bold text-site-ink-strong/70">
          شروع: {new Intl.DateTimeFormat("fa-IR").format(new Date(start_date))}
        </span>
      );
    }
  }

  return null;
}

export function ProductCard({ product }: { product: ProductListItem }) {
  const isUnavailable =
    (product.product_type === "physical" &&
      (product.physical_detail?.availability === "out_of_stock" ||
        product.physical_detail?.availability === "discontinued")) ||
    (product.course_detail?.enrollment_status === "full" && product.product_type !== "physical");
  const image = safePublicMediaUrl(product.featured_image);
  const discountPercent = product.is_on_sale && product.price_amount && product.sale_price_amount
    ? Math.max(1, Math.round((1 - product.sale_price_amount / product.price_amount) * 100))
    : null;

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="besat-shop-card group flex min-h-[360px] flex-col overflow-hidden rounded-[1.1rem] border border-site-line/80 bg-white p-2 shadow-[0_3px_14px_rgba(15,37,58,.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,37,58,.14)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-site-focus/30 motion-reduce:hover:translate-y-0 sm:min-h-[430px] sm:rounded-[1.35rem] sm:p-3"
    >
      <div className="relative">
        <ProductCardImage src={image} productType={product.product_type} />
        <div className="absolute inset-x-3 top-3 flex flex-wrap items-start gap-1.5">
          <TypeBadge type={product.product_type} />
          {product.is_on_sale ? (
            <span className="inline-flex items-center rounded-full bg-site-accent-strong px-3 py-1 text-xs font-bold text-white shadow-sm">
              تخفیف‌دار
            </span>
          ) : null}
        </div>
        {isUnavailable ? (
          <div className="absolute inset-0 flex items-center justify-center bg-site-inverse/45">
            <span className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-site-ink-strong">
              فعلاً موجود نیست
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 px-1 pb-1 pt-3 text-right sm:gap-3 sm:px-2 sm:pt-4">
        <h3 className="line-clamp-2 text-sm font-black leading-7 text-site-ink-strong sm:text-[17px] sm:leading-8">{product.title}</h3>
        {product.course_detail?.instructor_name ? (
          <span className="text-sm font-medium text-site-ink-strong/55">{product.course_detail.instructor_name}</span>
        ) : product.category ? (
          <span className="text-sm font-medium text-site-ink-strong/55">{product.category.title}</span>
        ) : null}

        <div className="flex flex-wrap items-center justify-start gap-2 pt-1 text-[11px] font-bold text-site-ink-strong/60">
          {product.is_featured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1.5 text-violet-700">
              <Users aria-hidden="true" className="size-3.5" /> محبوب کاربران
            </span>
          ) : null}
          {product.course_detail ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5">
              <Award aria-hidden="true" className="size-3.5" /> گواهی‌نامه
            </span>
          ) : null}
          {product.course_detail?.seats_left !== null && product.course_detail?.seats_left !== undefined ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-amber-800">
              <Star aria-hidden="true" className="size-3.5 fill-current" /> {product.course_detail.seats_left} ظرفیت
            </span>
          ) : null}
          {product.product_type !== "physical" && product.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="inline-flex max-w-full items-center rounded-full bg-violet-50 px-3 py-1.5 text-violet-700">
              <span className="truncate">{tag}</span>
            </span>
          ))}
        </div>

        <div className="mt-auto grid min-w-0 gap-2 border-t border-site-line/70 pt-4">
          <AvailabilityNote product={product} />
          <div className="flex min-w-0 flex-wrap items-center gap-2" dir="rtl">
            {product.is_on_sale ? (
              <span dir="rtl" className="besat-shop-price order-1 ml-auto inline-flex items-baseline gap-0.5 whitespace-nowrap text-[10px] font-semibold tabular-nums tracking-[-0.035em] text-site-ink-strong/45 line-through sm:text-xs">
                <span dir="ltr" className="inline-block whitespace-nowrap">{formatAmount(product.price_amount)}</span>
                <span className="shrink-0 text-[10px]">تومان</span>
              </span>
            ) : null}
            <span dir="rtl" className="besat-shop-price besat-shop-price-current order-2 inline-flex items-baseline gap-0.5 whitespace-nowrap">
              <span dir="ltr" className="inline-block whitespace-nowrap">{formatAmount(product.is_on_sale ? product.sale_price_amount : product.price_amount)}</span>
              <span className="shrink-0 text-[10px] sm:text-xs">تومان</span>
            </span>
            {discountPercent ? (
              <span className="besat-shop-price order-3 inline-flex h-7 w-12 shrink-0 items-center justify-center rounded-full bg-fuchsia-700 px-1 text-[9px] font-extrabold text-white sm:h-8 sm:w-14 sm:text-[10px]">
                ٪{discountPercent}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
