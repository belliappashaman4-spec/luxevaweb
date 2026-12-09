import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { getSiteContent, recordAuditLog, updateSiteContentSection } from "@/lib/db";
import { getClientIp } from "@/lib/security";
import type { SiteContentBundle } from "@/lib/types";

export async function GET() {
  const admin = await requireAdminUser("content");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const content = await getSiteContent();
  return NextResponse.json({ content });
}

export async function PUT(request: Request) {
  const admin = await requireAdminUser("content");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  const sectionKey = body?.sectionKey as keyof SiteContentBundle | undefined;
  if (!sectionKey || body?.value === undefined) {
    return NextResponse.json({ error: "Missing sectionKey or value" }, { status: 400 });
  }

  await updateSiteContentSection(sectionKey, body.value, admin.email);
  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "UPDATE_CMS_CONTENT",
    resource_type: "site_content",
    resource_id: sectionKey,
    ip_address: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/services");
  revalidatePath("/contact");

  return NextResponse.json({ ok: true });
}
