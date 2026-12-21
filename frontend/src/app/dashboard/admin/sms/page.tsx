import type { Metadata } from "next";
import { dashboardPages } from "@/components/dashboard/dashboard-data";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata: Metadata = { title: "پنل پیامکی | مدرسه بعثت" };

export default function SmsPage() {
  return <DashboardShell panel="admin" data={dashboardPages.admin} activeKey="sms" />;
}
