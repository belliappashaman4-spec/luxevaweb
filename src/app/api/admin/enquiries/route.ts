import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { listEnquiries, recordAuditLog, updateEnquiry } from "@/lib/db";
import { escapeCsvCell, getClientIp, sanitizeText } from "@/lib/security";
import type { EnquiryStatus } from "@/lib/types";

export async function GET(request: Request) {
  const admin = await requireAdminUser("enquiries");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const enquiries = await listEnquiries({
    search: searchParams.get("search") || undefined,
    status: searchParams.get("status") || undefined,
    projectType: searchParams.get("projectType") || undefined,
    fromDate: searchParams.get("fromDate") || undefined,
    toDate: searchParams.get("toDate") || undefined,
  });

  if (searchParams.get("export") === "csv") {
    const header = [
      "ID",
      "Created At",
      "Name",
      "Email",
      "Phone",
      "Project Type",
      "Location",
      "Estimated Budget",
      "Status",
      "Assigned To",
      "Source",
      "Message",
      "Internal Notes",
    ];
    const rows = enquiries.map((e) =>
      [
        e.id,
        e.created_at,
        e.name,
        e.email,
        e.phone,
        e.project_type,
        e.location,
        e.estimated_budget,
        e.status,
        e.assigned_to,
        e.source,
        e.message,
        e.internal_notes,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="luxevacare-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ enquiries });
}

export async function PATCH(request: Request) {
  const admin = await requireAdminUser("enquiries");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json();
  if (!body?.id) return NextResponse.json({ error: "Missing enquiry ID" }, { status: 400 });

  const updated = await updateEnquiry(String(body.id), {
    status: body.status as EnquiryStatus | undefined,
    assigned_to: body.assigned_to !== undefined ? sanitizeText(body.assigned_to, 120) : undefined,
    internal_notes: body.internal_notes !== undefined ? sanitizeText(body.internal_notes, 2000) : undefined,
    actorName: admin.full_name,
  });

  if (!updated) return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });

  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "UPDATE_ENQUIRY",
    resource_type: "enquiry",
    resource_id: updated.id,
    details: { status: updated.status, assigned_to: updated.assigned_to },
    ip_address: getClientIp(request),
  });

  return NextResponse.json({ enquiry: updated });
}
