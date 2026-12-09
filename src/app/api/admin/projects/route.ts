import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { deleteProject, listProjects, recordAuditLog, upsertProject } from "@/lib/db";
import { getClientIp, sanitizeSlug, sanitizeText } from "@/lib/security";

export async function GET() {
  const admin = await requireAdminUser("projects");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const projects = await listProjects();
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("projects");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const title = sanitizeText(body.title, 160);
    if (!title) return NextResponse.json({ error: "Project title is required" }, { status: 400 });
    const slug = sanitizeSlug(body.slug || title);

    const project = await upsertProject({
      ...body,
      title,
      slug,
      subtitle: sanitizeText(body.subtitle || "", 200),
      location: sanitizeText(body.location || "Bengaluru", 120),
      summary: sanitizeText(body.summary || "", 500),
      description: sanitizeText(body.description || "", 5000),
      design_concept: sanitizeText(body.design_concept || "", 2000),
      materials_finishes: Array.isArray(body.materials_finishes)
        ? body.materials_finishes.map((m: unknown) => sanitizeText(m, 160)).filter(Boolean)
        : typeof body.materials_finishes === "string"
        ? body.materials_finishes
            .split("\n")
            .map((s: string) => sanitizeText(s, 160))
            .filter(Boolean)
        : [],
    });

    await recordAuditLog({
      actor_id: admin.id,
      actor_email: admin.email,
      action: body.id ? "UPDATE_PROJECT" : "CREATE_PROJECT",
      resource_type: "project",
      resource_id: project.id,
      details: { slug: project.slug, status: project.status },
      ip_address: getClientIp(request),
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath(`/projects/${project.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ project });
  } catch (err) {
    console.error("[Admin Projects POST]", err);
    return NextResponse.json({ error: "Unable to save project (ensure slug is unique)." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdminUser("projects");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing project id" }, { status: 400 });

  await deleteProject(id);
  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "DELETE_PROJECT",
    resource_type: "project",
    resource_id: id,
    ip_address: getClientIp(request),
  });

  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}
