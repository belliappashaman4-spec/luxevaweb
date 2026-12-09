import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth";
import { getDashboardOverview, markNotificationsRead } from "@/lib/db";

export async function GET() {
  const admin = await requireAdminUser("overview");
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const overview = await getDashboardOverview();
  return NextResponse.json(overview);
}

export async function POST() {
  const admin = await requireAdminUser("overview");
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await markNotificationsRead();
  return NextResponse.json({ ok: true });
}
