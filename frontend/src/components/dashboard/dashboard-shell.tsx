"use client";

import Link from "next/link";
import { PanelLogoutButton } from "@/components/auth/panel-logout-button";
import { BesatLogoMark } from "@/components/shared/besat-logo";
import { DashboardOverview } from "@/components/dashboard/panel-overviews";
import { DashboardSectionContent } from "@/components/dashboard/dashboard-section-content";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { DashboardMobileMenu } from "@/components/dashboard/dashboard-mobile-menu";
import { PanelIcon } from "@/components/dashboard/panel-icons";
import type { DashboardPageData, DashboardPageKey, DashboardMenuRole } from "@/components/dashboard/dashboard-data";
import { readBesatSession } from "@/lib/auth/auth-session";
import { useState } from "react";

type DashboardShellProps = {
  data: DashboardPageData;
  activeKey?: DashboardPageKey;
  panel: "admin" | "contentManager" | "parents";
};

function SidebarMenu({
  data,
  activeKey,
  mobile = false,
  collapsed = false,
}: {
  data: DashboardPageData;
  activeKey: string;
  mobile?: boolean;
  collapsed?: boolean;
}) {
  return (
    <nav
      className={
        mobile
          ? "grid max-h-[65vh] gap-1 overflow-y-auto p-3"
          : `besat-panel-menu-scroll min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pb-3 ${collapsed ? "px-2" : "px-3"}`
      }
      aria-label="منوی پنل"
    >
      {data.menu.filter((item) => !item.hidden).map((item) => {
        const isActive = item.key === activeKey;
        if (item.restricted) return <div key={item.key} className="dashboard-menu-item"><button type="button" onClick={() => window.alert("این بخش در حال به‌روزرسانی است.")} className="dashboard-sidebar-link w-full text-right opacity-65"><PanelIcon name={item.icon} className="size-[1.35rem] shrink-0" /><span className="line-through">{item.label}</span></button></div>;
        return (
          <div key={item.key} className={`dashboard-menu-item ${item.dividerBefore ? "has-divider border-t border-white/16 pt-3" : ""}`}>
            <Link
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              title={collapsed && !mobile ? item.label : undefined}
              className={`dashboard-sidebar-link ${isActive ? "is-active" : ""} ${
                mobile ? "!text-panel-ink-strong hover:!bg-panel-accent-soft" : ""
              } ${collapsed && !mobile ? "justify-center !px-2" : ""}`}
            >
              <PanelIcon name={item.icon} className="size-[1.35rem] shrink-0" />
              {(!collapsed || mobile) && <span>{item.label}</span>}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

function Sidebar({
  data,
  activeKey,
  collapsed,
  onToggle,
}: {
  data: DashboardPageData;
  activeKey: string;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <aside
      className="hidden lg:sticky lg:top-4 lg:block lg:h-[calc(100dvh-2rem)] lg:self-start lg:px-2"
      aria-label="نوار کناری داشبورد"
    >
      <div className="besat-dashboard-sidebar flex h-full min-h-0 flex-col overflow-hidden text-white">
        <div className={`besat-dashboard-brand mx-2 mb-2 mt-2 flex shrink-0 items-center border-b border-white/18 pb-3 ${collapsed ? "flex-col gap-2" : "gap-2"}`}>
          <Link href="/" title="بازگشت به سایت بعثت" className={`flex min-w-0 items-center gap-2 ${collapsed ? "justify-center" : "flex-1"}`}>
            <BesatLogoMark size="sm" tone="light" className="!h-11 !w-11 shrink-0" />
            {!collapsed && <span className="text-sm font-bold text-white">مجتمع آموزشی بعثت</span>}
          </Link>
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "باز کردن منوی کناری" : "جمع کردن منوی کناری"}
            aria-expanded={!collapsed}
            title={collapsed ? "باز کردن منو" : "جمع کردن منو"}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <PanelIcon name="menu" className="size-5" />
          </button>
        </div>

        <SidebarMenu data={data} activeKey={activeKey} collapsed={collapsed} />

        <div className={`besat-dashboard-sidebar-footer shrink-0 border-t border-white/16 ${collapsed ? "space-y-2 p-2" : "p-3"}`}>
          <Link href="/" title="بازگشت به سایت" className={`dashboard-sidebar-link ${collapsed ? "justify-center !px-2" : ""}`}>
            <PanelIcon name="globe" className="size-[1.35rem] shrink-0" />
            {!collapsed && <span>بازگشت به سایت</span>}
          </Link>
          <div className="mt-1">
            <PanelLogoutButton className={`dashboard-sidebar-link dashboard-sidebar-link--danger w-full disabled:opacity-60 ${collapsed ? "justify-center !px-2 [&>span]:hidden" : ""}`} />
          </div>
        </div>
      </div>
    </aside>
  );
}

export function DashboardShell({ data, activeKey = "overview", panel }: DashboardShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const role = readBesatSession()?.role as DashboardMenuRole | undefined;
  const restrictedAdmin = readBesatSession()?.restrictedAdmin ?? false;
  const restrictedKeys = new Set(["pages", "content", "news", "announcements", "gallery", "media", "albums", "virtualTour", "sms", "users"]);
  const visibleData = {
    ...data,
    menu: data.menu.filter(
      (item) => !item.roles || item.roles.includes(role ?? "parent"),
    ).map((item) => ({ ...item, restricted: restrictedAdmin && restrictedKeys.has(item.key) })),
  };
  const requestedItem = data.menu.find((item) => item.key === activeKey);
  const activeItem = visibleData.menu.find((item) => item.key === activeKey);
  const fallbackItem = visibleData.menu[0];
  const isForbidden = Boolean(requestedItem) && (!activeItem || activeItem.restricted);
  const isUnknown = !requestedItem;
  const isUnavailable = isForbidden || isUnknown;
  const displayedItem = activeItem ?? fallbackItem;
  const profileItem = visibleData.menu.find((item) => item.key === "profile");
  const isOverview = displayedItem.key === "overview";

  return (
    <main className="besat-dashboard h-dvh overflow-hidden bg-panel-canvas text-slate-900" dir="rtl">
      <a href="#dashboard-content" className="sr-only z-50 rounded-md bg-white px-4 py-3 text-sm font-bold text-panel-ink-strong focus:not-sr-only focus:fixed focus:right-4 focus:top-4">
        رفتن به محتوای اصلی
      </a>
      <div className={`grid h-full min-h-0 grid-cols-1 items-stretch ${sidebarCollapsed ? "lg:grid-cols-[5.25rem_minmax(0,1fr)]" : "lg:grid-cols-[17rem_minmax(0,1fr)]"}`}>
        <Sidebar
          data={visibleData}
          activeKey={isUnavailable ? "" : displayedItem.key}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((value) => !value)}
        />

        <section className="flex min-h-0 min-w-0 flex-col">
          <DashboardTopbar
            panel={panel}
            profileHref={profileItem?.href ?? visibleData.currentPath}
            mobileMenu={<DashboardMobileMenu data={visibleData} activeKey={isUnavailable ? "" : displayedItem.key} />}
          />

          <div id="dashboard-content" tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="mx-auto w-full max-w-[112rem] px-4 py-6 sm:px-6 lg:px-7 lg:py-7">
            <header className="mb-5 flex flex-wrap items-end justify-between gap-4 text-right">
              <div>
                <div className="flex items-center gap-2">
                  {!isOverview && !isUnavailable ? <PanelIcon name={displayedItem.icon} className="size-6 text-panel-ink-link" /> : null}
                  <h1 className="text-2xl font-black text-panel-ink-strong sm:text-[1.65rem]">
                    {isUnknown ? "مسیر نامعتبر" : isForbidden ? "دسترسی محدود" : isOverview ? visibleData.title : displayedItem.label}
                  </h1>
                </div>
                <p className="mt-2 max-w-3xl text-sm font-medium leading-7 text-slate-500">
                  {isUnknown
                    ? "این بخش در پنل وجود ندارد یا نشانی آن تغییر کرده است."
                    : isForbidden
                    ? "حساب کاربری شما اجازه دسترسی به این بخش را ندارد."
                    : isOverview
                      ? visibleData.description
                      : displayedItem.description}
                </p>
              </div>
            </header>

            {isUnavailable ? (
              <section role="alert" className="panel-card max-w-2xl border-rose-100 bg-rose-50/50 text-right">
                <PanelIcon name="warning" className="size-8 text-rose-600" />
                <h2 className="mt-4 text-lg font-black text-panel-ink-strong">{isUnknown ? "این مسیر در دسترس نیست" : "این مسیر برای نقش شما در دسترس نیست"}</h2>
                <p className="mt-2 text-sm font-medium leading-7 text-slate-600">
                  {isUnknown ? "از یکی از بخش‌های منوی پنل استفاده کنید یا نشانی را بررسی کنید." : "برای ادامه، یکی از بخش‌های قابل‌دسترسی را از منوی پنل انتخاب کنید."}
                </p>
                <Link href={fallbackItem.href} className="mt-4 inline-flex rounded-lg bg-panel-action px-4 py-2 text-sm font-bold text-white">
                  بازگشت به پنل
                </Link>
              </section>
            ) : isOverview ? (
              <DashboardOverview panel={panel} data={visibleData} />
            ) : (
              <DashboardSectionContent
                panel={panel}
                sectionKey={displayedItem.key}
                roleTitle={visibleData.roleTitle}
              />
            )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
