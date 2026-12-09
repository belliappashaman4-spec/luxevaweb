import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import {
  convertChatLeadToEnquiry,
  getChatbotAnalytics,
  listChatLeads,
  recordAuditLog,
  updateChatLead,
} from "@/lib/db";
import { escapeCsvCell, getClientIp, sanitizeText } from "@/lib/security";
import type { ChatLeadStatus } from "@/lib/types";

export async function GET(request: Request) {
  const admin = await requireAdminUser("chatbot");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const [leads, analytics] = await Promise.all([listChatLeads(), getChatbotAnalytics()]);

  if (searchParams.get("export") === "csv") {
    const header = [
      "ID",
      "Created At",
      "Customer Name",
      "Phone",
      "Email",
      "Project Type",
      "Location",
      "Property Type",
      "Property Size",
      "Budget",
      "Expected Start",
      "Lead Status",
      "Assigned To",
      "Requirements",
      "Internal Notes",
    ];
    const rows = leads.map((l) =>
      [
        l.id,
        l.created_at,
        l.customer_name,
        l.phone,
        l.email,
        l.project_type,
        l.location,
        l.property_type,
        l.property_size,
        l.budget,
        l.expected_start_date,
        l.lead_status,
        l.assigned_to,
        l.requirements,
        l.internal_notes,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    return new NextResponse([header.join(","), ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="luxevacare-chatbot-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ leads, analytics });
}

export async function PATCH(request: Request) {
  const admin = await requireAdminUser("chatbot");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  if (!body?.id) return NextResponse.json({ error: "Missing lead ID" }, { status: 400 });

  const updated = await updateChatLead(String(body.id), {
    lead_status: body.lead_status as ChatLeadStatus | undefined,
    assigned_to: body.assigned_to !== undefined ? sanitizeText(body.assigned_to, 120) : undefined,
    internal_notes: body.internal_notes !== undefined ? sanitizeText(body.internal_notes, 2000) : undefined,
  });

  if (!updated) return NextResponse.json({ error: "Chatbot lead not found" }, { status: 404 });

  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "UPDATE_CHATBOT_LEAD",
    resource_type: "chat_lead",
    resource_id: updated.id,
    details: { lead_status: updated.lead_status, assigned_to: updated.assigned_to },
    ip_address: getClientIp(request),
  });

  return NextResponse.json({ lead: updated });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("chatbot");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  if (body?.action === "convert" && body?.leadId) {
    const enquiry = await convertChatLeadToEnquiry(String(body.leadId));
    if (!enquiry) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

    await recordAuditLog({
      actor_id: admin.id,
      actor_email: admin.email,
      action: "CONVERT_CHAT_LEAD_TO_ENQUIRY",
      resource_type: "chat_lead",
      resource_id: String(body.leadId),
      details: { enquiryId: enquiry.id },
      ip_address: getClientIp(request),
    });

    return NextResponse.json({ ok: true, enquiry });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
