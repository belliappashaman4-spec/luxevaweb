import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminUser } from "@/lib/auth";
import {
  createUserAccount,
  listAuditLogs,
  listUsers,
  recordAuditLog,
  updateUserAccount,
} from "@/lib/db";
import { getClientIp, sanitizeText } from "@/lib/security";
import type { UserRole } from "@/lib/types";

const createSchema = z.object({
  email: z.string().email(),
  full_name: z.string().min(2).max(120),
  role: z.enum(["super_admin", "content_manager", "sales_manager", "client"]),
  password: z.string().min(10, "Password must be at least 10 characters").max(128),
  phone: z.string().max(25).optional().default(""),
  title: z.string().max(120).optional().default(""),
});

export async function GET() {
  const admin = await requireAdminUser("users");
  if (!admin) return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  const [users, auditLogs] = await Promise.all([listUsers(), listAuditLogs(80)]);
  return NextResponse.json({ users, auditLogs });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("users");
  if (!admin) return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid user details." },
        { status: 400 }
      );
    }

    const user = await createUserAccount({
      email: parsed.data.email,
      full_name: sanitizeText(parsed.data.full_name, 120),
      role: parsed.data.role,
      password: parsed.data.password,
      phone: sanitizeText(parsed.data.phone, 25),
      title: sanitizeText(parsed.data.title, 120),
    });

    await recordAuditLog({
      actor_id: admin.id,
      actor_email: admin.email,
      action: "CREATE_USER",
      resource_type: "user",
      resource_id: user.id,
      details: { email: user.email, role: user.role },
      ip_address: getClientIp(request),
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("[Admin Users POST]", err);
    return NextResponse.json({ error: "Unable to create user (email may already exist)." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const admin = await requireAdminUser("users");
  if (!admin) return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });

  const body = await request.json();
  if (!body?.id) return NextResponse.json({ error: "Missing user id" }, { status: 400 });

  const updated = await updateUserAccount(String(body.id), {
    full_name: body.full_name ? sanitizeText(body.full_name, 120) : undefined,
    role: body.role as UserRole | undefined,
    phone: body.phone !== undefined ? sanitizeText(body.phone, 25) : undefined,
    title: body.title !== undefined ? sanitizeText(body.title, 120) : undefined,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : undefined,
    password: body.password && String(body.password).length >= 10 ? String(body.password) : undefined,
  });

  if (!updated) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "UPDATE_USER",
    resource_type: "user",
    resource_id: updated.id,
    details: { role: updated.role, is_active: updated.is_active },
    ip_address: getClientIp(request),
  });

  return NextResponse.json({ user: updated });
}
