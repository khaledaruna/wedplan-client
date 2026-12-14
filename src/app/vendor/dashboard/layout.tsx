import type { ReactNode } from "react";

import { requireRole } from "@/lib/auth-guard";

interface VendorDashboardLayoutProps {
  children: ReactNode;
}

export default async function VendorDashboardLayout({
  children,
}: VendorDashboardLayoutProps) {
  await requireRole("vendor");

  return <>{children}</>;
}