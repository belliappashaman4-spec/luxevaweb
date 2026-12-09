import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth";
import { getClientProjectBundle, listClientProjects } from "@/lib/db";
import { ClientPortalLogin } from "@/components/client-portal/ClientPortalLogin";
import { ClientPortalApp } from "@/components/client-portal/ClientPortalApp";
import type { ClientProjectBundle } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Client Portal | LuxevaCare",
  robots: { index: false, follow: false },
};

export default async function ClientPortalPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "client") {
    return <ClientPortalLogin />;
  }

  // Strictly scoped to the authenticated client's own ID
  const projects = await listClientProjects(user.id);
  const bundles = (
    await Promise.all(projects.map((p) => getClientProjectBundle(p.id, user.id)))
  ).filter(Boolean) as ClientProjectBundle[];

  return <ClientPortalApp client={user} initialBundles={bundles} />;
}
