import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiry } from "@/lib/db";
import { dispatchLeadNotifications } from "@/lib/notifications";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const prospectusSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(25),
  city: z.string().trim().max(80).optional().default("Bengaluru"),
  website_url: z.string().optional().default(""),
});

const PROSPECTUS_URL = "/downloads/LuxevaCare-Digital-Prospectus.pdf";
const PROSPECTUS_FILE = "LuxevaCare-Digital-Prospectus.pdf";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public:prospectus:${ip}`, 12, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many download requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = prospectusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please fill in your name, email, and phone number." },
        { status: 400 }
      );
    }

    if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
      return NextResponse.json({
        ok: true,
        downloadUrl: PROSPECTUS_URL,
        fileName: PROSPECTUS_FILE,
      });
    }

    const cleanName = sanitizeText(parsed.data.name, 120);
    const cleanEmail = sanitizeText(parsed.data.email, 160).toLowerCase();
    const cleanPhone = sanitizeText(parsed.data.phone, 25);
    const cleanCity = sanitizeText(parsed.data.city || "Bengaluru", 80);

    try {
      const enquiry = await createEnquiry({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        project_type: "Digital Prospectus Download",
        location: cleanCity,
        estimated_budget: "Prospectus Lead",
        message: `Customer downloaded the official 17-page LuxevaCare Digital Prospectus PDF (${PROSPECTUS_FILE}). Region: ${cleanCity}.`,
        source: "digital_prospectus",
      });

      void dispatchLeadNotifications({
        channel: "contact_form",
        customerName: enquiry.name,
        phone: enquiry.phone,
        email: enquiry.email,
        projectType: "Digital Prospectus Download",
        location: cleanCity,
        budget: "Prospectus Lead",
        summary: `Downloaded LuxevaCare Official Digital Prospectus PDF (17 Pages) — Region: ${cleanCity}.`,
      });
    } catch (dbErr) {
      console.error("[Prospectus API] Non-fatal lead save error:", dbErr);
    }

    return NextResponse.json(
      {
        ok: true,
        downloadUrl: PROSPECTUS_URL,
        fileName: PROSPECTUS_FILE,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[Prospectus API] Error:", err);
    return NextResponse.json(
      { error: "Unable to process download request right now. Please try again." },
      { status: 500 }
    );
  }
}
