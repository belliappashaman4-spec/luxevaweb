import type { Metadata } from "next";
import { ADMIN_ROLES, getSessionUser, ROLE_PERMISSIONS } from "@/lib/auth";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Admin Portal | LuxevaCare",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ tab }, user] = await Promise.all([searchParams, getSessionUser()]);

  if (!user || !ADMIN_ROLES.includes(user.role)) {
    return <AdminLogin />;
  }

  return (
    <AdminShell
      user={user}
      permissions={ROLE_PERMISSIONS[user.role] || []}
      initialTab={tab || "overview"}
    />
  );
}
