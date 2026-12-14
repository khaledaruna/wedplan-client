import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth-guard";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  await requireRole("customer");

  return <>{children}</>;
}
