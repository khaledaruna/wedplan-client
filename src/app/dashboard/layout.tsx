import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth-guard";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  await requireRole("customer");

  return <DashboardShell role="customer">{children}</DashboardShell>;
}