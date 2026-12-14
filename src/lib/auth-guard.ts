import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

type UserRole = "customer" | "vendor" | "admin";

function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "customer":
      return "/dashboard";
    case "vendor":
      return "/vendor/dashboard";
    case "admin":
      return "/admin/dashboard";
  }
}

export async function requireRole(requiredRole: UserRole) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect(
      `/login?next=${encodeURIComponent(getDashboardPath(requiredRole))}`
    );
  }

  const role = session.user.role;

  if (
    role !== "customer" &&
    role !== "vendor" &&
    role !== "admin"
  ) {
    redirect("/login?error=invalid-role");
  }

  if (role !== requiredRole) {
    redirect(getDashboardPath(role));
  }

  return session;
}
