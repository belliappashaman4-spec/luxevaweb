import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { listSeoPages, recordAuditLog, upsertSeoPage } from "@/lib/db";
import { getClientIp, sanitizeText } from "@/lib/security";

export async function GET() {
  const admin = await requireAdminUser("seo");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const pages = await listSeoPages();
  return NextResponse.json({ pages });
}

export async function PUT(request: Request) {
  const admin = await requireAdminUser("seo");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  if (!body?.path) return NextResponse.json({ error: "Missing page path" }, { status: 400 });

  const updated = await upsertSeoPage({
    path: sanitizeText(body.path, 120),
    page_name: sanitizeText(body.page_name || body.path, 120),
    seo_title: sanitizeText(body.seo_title || "", 180),
    meta_description: sanitizeText(body.meta_description || "", 320),
    canonical_url: sanitizeText(body.canonical_url || "", 260),
    og_image: sanitizeText(body.og_image || "/images/hero-living.jpg", 260),
    image_alt: sanitizeText(body.image_alt || "", 200),
    robots_index: Boolean(body.robots_index ?? true),
    structured_data_enabled: Boolean(body.structured_data_enabled ?? true),
  });

  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "UPDATE_SEO",
    resource_type: "seo_page",
    resource_id: updated.path,
    ip_address: getClientIp(request),
  });

  revalidatePath(updated.path);
  return NextResponse.json({ page: updated });
}
