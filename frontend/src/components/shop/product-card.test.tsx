import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProductListItem } from "@/types/shop";
import { ProductCard } from "@/components/shop/product-card";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

afterEach(cleanup);

const product: ProductListItem = {
  id: 1,
  product_type: "online_course",
  title: "دوره آزمایشی",
  slug: "sample-course",
  short_description: null,
  featured_image: "/media/missing-course-cover.jpg",
  category: { id: 2, title: "دوره‌های آنلاین", slug: "online" },
  tags: [],
  price_amount: 2_500_000_000,
  sale_price_amount: 1_800_000_000,
  price_display: null,
  sale_price_display: null,
  is_on_sale: true,
  is_featured: true,
  is_important: false,
  status: "published",
  is_published: true,
  physical_detail: null,
  course_detail: {
    instructor_name: null,
    course_type: null,
    duration_minutes: null,
    capacity: null,
    seats_left: 4,
    start_date: "2026-12-27",
    prerequisites: null,
    level: null,
    enrollment_status: "open",
    access_duration_days: 30,
  },
};

describe("ProductCard layout resilience", () => {
  it("keeps a visible product artwork fallback when the image URL fails", () => {
    const { container } = render(<ProductCard product={product} />);
    const image = container.querySelector("img");
    expect(image).not.toBeNull();

    fireEvent.error(image!);

    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("تصویر محصول موجود نیست")).toBeInTheDocument();
  });

  it("keeps sale prices and course availability in separate, non-wrapping lines", () => {
    const { container } = render(<ProductCard product={product} />);
    const priceLines = container.querySelectorAll("span.whitespace-nowrap");

    expect(priceLines).toHaveLength(2);
    expect(priceLines[0]).toHaveTextContent("۲۵۰٬۰۰۰٬۰۰۰تومان");
    expect(priceLines[1]).toHaveTextContent("۱۸۰٬۰۰۰٬۰۰۰تومان");
    expect(screen.getByText(/صندلی باقی‌مانده/)).toBeInTheDocument();
  });
});
