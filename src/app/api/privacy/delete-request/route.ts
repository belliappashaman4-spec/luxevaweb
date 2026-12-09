import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { createDataDeletionRequest } from "@/lib/db";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const schema = z.object({
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(25).optional().default(""),
  reason: z.string().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public:privacy:${ip}`, 5, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Please try again later." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success || (!parsed.data.email && !parsed.data.phone)) {
      return NextResponse.json(
        { error: "Please provide either your email address or phone number." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("luxevacare_chat_token")?.value || "";

    await createDataDeletionRequest({
      email: sanitizeText(parsed.data.email || "", 160),
      phone: sanitizeText(parsed.data.phone || "", 25),
      session_token: sessionToken,
      reason: sanitizeText(parsed.data.reason || "", 1000),
    });

    return NextResponse.json({
      ok: true,
      message:
        "Your personal data deletion request has been logged. Our privacy officer will process it promptly.",
    });
  } catch {
    return NextResponse.json({ error: "Unable to submit deletion request." }, { status: 500 });
  }
}
