import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import {
  addClientMessage,
  addClientProjectDocument,
  addClientProjectUpdate,
  createClientProject,
  createUserAccount,
  getClientProjectBundle,
  listClientProjects,
  listUsers,
  recordAuditLog,
  updateClientProjectProgress,
} from "@/lib/db";
import { getClientIp, sanitizeText } from "@/lib/security";

export async function GET(request: Request) {
  const admin = await requireAdminUser("clients");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  if (projectId) {
    const bundle = await getClientProjectBundle(projectId);
    return NextResponse.json({ bundle });
  }

  const [projects, clients] = await Promise.all([listClientProjects(), listUsers("client")]);
  return NextResponse.json({ projects, clients });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("clients");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const action = body?.action;

    if (action === "invite_client") {
      if (!body.email || !body.full_name || !body.password || String(body.password).length < 10) {
        return NextResponse.json(
          { error: "Name, email, and initial password (min 10 chars) are required." },
          { status: 400 }
        );
      }
      const client = await createUserAccount({
        email: String(body.email),
        full_name: sanitizeText(body.full_name, 120),
        role: "client",
        password: String(body.password),
        phone: sanitizeText(body.phone || "", 25),
        title: "Residence Client",
      });
      await recordAuditLog({
        actor_id: admin.id,
        actor_email: admin.email,
        action: "INVITE_CLIENT_PORTAL_USER",
        resource_type: "client",
        resource_id: client.id,
        ip_address: getClientIp(request),
      });
      return NextResponse.json({ client }, { status: 201 });
    }

    if (action === "create_project") {
      const project = await createClientProject({
        client_id: String(body.client_id),
        title: sanitizeText(body.title, 160),
        location: sanitizeText(body.location || "Bengaluru", 120),
        status: sanitizeText(body.status || "Discovery", 60),
        progress_percent: Number(body.progress_percent || 10),
        estimated_handover: sanitizeText(body.estimated_handover || "", 40),
        lead_designer: sanitizeText(body.lead_designer || admin.full_name, 120),
        overview: sanitizeText(body.overview || "", 1500),
      });
      return NextResponse.json({ project }, { status: 201 });
    }

    if (action === "add_update") {
      await addClientProjectUpdate({
        client_project_id: String(body.client_project_id),
        title: sanitizeText(body.title, 160),
        body: sanitizeText(body.body, 2000),
        author_name: admin.full_name,
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "add_document") {
      await addClientProjectDocument({
        client_project_id: String(body.client_project_id),
        title: sanitizeText(body.title, 160),
        doc_type: sanitizeText(body.doc_type || "Design Presentation", 80),
        file_url: sanitizeText(body.file_url, 400),
        notes: sanitizeText(body.notes || "", 500),
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "send_message") {
      const msg = await addClientMessage({
        client_project_id: String(body.client_project_id),
        sender_id: admin.id,
        sender_name: `${admin.full_name} (LuxevaCare Studio)`,
        sender_role: "studio",
        message: sanitizeText(body.message, 2000),
      });
      return NextResponse.json({ message: msg });
    }

    if (action === "update_progress") {
      await updateClientProjectProgress(
        String(body.client_project_id),
        sanitizeText(body.status, 60),
        Math.min(100, Math.max(0, Number(body.progress_percent || 0)))
      );
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("[Admin Clients POST]", err);
    return NextResponse.json({ error: "Unable to complete client portal action." }, { status: 400 });
  }
}
