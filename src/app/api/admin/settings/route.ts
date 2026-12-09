import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { getSiteSettings, recordAuditLog, updateSiteSettings } from "@/lib/db";
import { getClientIp } from "@/lib/security";

export async function GET() {
  const admin = await requireAdminUser("settings");
  if (!admin) return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const admin = await requireAdminUser("settings");
  if (!admin) return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });

  const body = await request.json();
  const updated = await updateSiteSettings(body);

  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "UPDATE_SITE_SETTINGS",
    resource_type: "site_settings",
    resource_id: "default",
    ip_address: getClientIp(request),
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ settings: updated });
}
