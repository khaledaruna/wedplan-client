import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth-guard";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface AdminDashboardLayoutProps {
  children: ReactNode;
}

export default async function AdminDashboardLayout({
  children,
}: AdminDashboardLayoutProps) {
  await requireRole("admin");

  return <DashboardShell role="admin">{children}</DashboardShell>;
}