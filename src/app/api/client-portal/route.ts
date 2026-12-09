import { NextResponse } from "next/server";
import { requireClientUser } from "@/lib/auth";
import {
  addClientMessage,
  getClientProjectBundle,
  listClientProjects,
  respondClientApproval,
  respondClientMaterial,
} from "@/lib/db";
import { sanitizeText } from "@/lib/security";

export async function GET() {
  const client = await requireClientUser();
  if (!client) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Strictly filtered by authenticated client.id — zero cross-client leakage
  const ownedProjects = await listClientProjects(client.id);
  const bundles = await Promise.all(
    ownedProjects.map((p) => getClientProjectBundle(p.id, client.id))
  );

  return NextResponse.json({
    client: {
      id: client.id,
      full_name: client.full_name,
      email: client.email,
      phone: client.phone,
    },
    projects: bundles.filter(Boolean),
  });
}

export async function POST(request: Request) {
  const client = await requireClientUser();
  if (!client) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const projectId = String(body?.projectId || "");
  if (!projectId) return NextResponse.json({ error: "Missing projectId" }, { status: 400 });

  // Ownership check before any write
  const owned = await getClientProjectBundle(projectId, client.id);
  if (!owned) {
    return NextResponse.json({ error: "Forbidden — project not associated with your account." }, { status: 403 });
  }

  if (body.action === "send_message") {
    const clean = sanitizeText(body.message || "", 2000);
    if (!clean) return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
    const message = await addClientMessage({
      client_project_id: projectId,
      sender_id: client.id,
      sender_name: client.full_name,
      sender_role: "client",
      message: clean,
    });
    return NextResponse.json({ message });
  }

  if (body.action === "respond_approval") {
    const status = body.status === "Approved" ? "Approved" : "Changes Requested";
    await respondClientApproval(
      String(body.approvalId),
      projectId,
      status,
      sanitizeText(body.comment || "", 800)
    );
    return NextResponse.json({ ok: true });
  }

  if (body.action === "respond_material") {
    const status = body.status === "Approved" ? "Approved" : "Revision Requested";
    await respondClientMaterial(String(body.materialId), projectId, status);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
