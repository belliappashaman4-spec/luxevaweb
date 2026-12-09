import { NextResponse } from "next/server";
import { z } from "zod";
import { completePasswordReset, requestPasswordReset } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/security";

const requestSchema = z.object({
  action: z.literal("request"),
  email: z.string().email(),
});

const completeSchema = z.object({
  action: z.literal("complete"),
  token: z.string().min(10),
  newPassword: z.string().min(10).max(128),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth:reset:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  try {
    const body = await request.json();
    if (body?.action === "complete") {
      const parsed = completeSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid token or password (minimum 10 characters)." },
          { status: 400 }
        );
      }
      const res = await completePasswordReset(parsed.data.token, parsed.data.newPassword);
      if (!res.ok) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ ok: true, message: "Password updated. You may now sign in." });
    }

    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    const res = await requestPasswordReset(parsed.data.email);
    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, password reset instructions have been issued.",
      devToken: res.devToken,
    });
  } catch {
    return NextResponse.json({ error: "Unable to process password reset." }, { status: 500 });
  }
}
