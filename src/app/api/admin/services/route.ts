import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { deleteService, listServices, recordAuditLog, upsertService } from "@/lib/db";
import { getClientIp, sanitizeSlug, sanitizeText } from "@/lib/security";

export async function GET() {
  const admin = await requireAdminUser("services");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const services = await listServices(false);
  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("services");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const name = sanitizeText(body.name, 140);
    if (!name) return NextResponse.json({ error: "Service name is required" }, { status: 400 });
    const slug = sanitizeSlug(body.slug || name);

    const service = await upsertService({
      ...body,
      name,
      slug,
      deliverables: Array.isArray(body.deliverables)
        ? body.deliverables.map((d: unknown) => sanitizeText(d, 200)).filter(Boolean)
        : typeof body.deliverables === "string"
        ? body.deliverables
            .split("\n")
            .map((s: string) => sanitizeText(s, 200))
            .filter(Boolean)
        : [],
    });

    await recordAuditLog({
      actor_id: admin.id,
      actor_email: admin.email,
      action: body.id ? "UPDATE_SERVICE" : "CREATE_SERVICE",
      resource_type: "service",
      resource_id: service.id,
      details: { slug: service.slug, is_available: service.is_available },
      ip_address: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${service.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ service });
  } catch {
    return NextResponse.json({ error: "Unable to save service." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdminUser("services");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing service id" }, { status: 400 });

  await deleteService(id);
  revalidatePath("/services");
  return NextResponse.json({ ok: true });
}
