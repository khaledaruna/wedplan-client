import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth-guard";
import DashboardShell from "@/components/dashboard/DashboardShell";

interface VendorDashboardLayoutProps {
  children: ReactNode;
}

export default async function VendorDashboardLayout({
  children,
}: VendorDashboardLayoutProps) {
  await requireRole("vendor");

  return <DashboardShell role="vendor">{children}</DashboardShell>;
}