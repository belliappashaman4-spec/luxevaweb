import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiry } from "@/lib/db";
import { dispatchLeadNotifications } from "@/lib/notifications";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const enquirySchema = z.object({
  name: z.string().min(2, "Please enter your name").max(120),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "Please enter a valid phone number").max(25),
  project_type: z.string().min(2).max(120),
  location: z.string().min(2, "Please share your project location").max(140),
  estimated_budget: z.string().max(100).optional().default(""),
  message: z.string().max(2500).optional().default(""),
  source: z.string().max(50).optional().default("contact_form"),
  // Honeypot spam protection field — must remain empty
  website_url: z.string().optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public:enquiry:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions from your network. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please check all required fields." },
        { status: 400 }
      );
    }

    // Silent drop for bot submissions filling honeypot field
    if (parsed.data.website_url && parsed.data.website_url.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "accepted" });
    }

    const enquiry = await createEnquiry({
      name: sanitizeText(parsed.data.name, 120),
      email: sanitizeText(parsed.data.email, 160).toLowerCase(),
      phone: sanitizeText(parsed.data.phone, 25),
      project_type: sanitizeText(parsed.data.project_type, 120),
      location: sanitizeText(parsed.data.location, 140),
      estimated_budget: sanitizeText(parsed.data.estimated_budget, 100),
      message: sanitizeText(parsed.data.message, 2500),
      source: sanitizeText(parsed.data.source, 50),
    });

    // Fire-and-forget notification (never blocks or breaks DB persistence)
    void dispatchLeadNotifications({
      channel: "contact_form",
      customerName: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email,
      projectType: enquiry.project_type,
      location: enquiry.location,
      budget: enquiry.estimated_budget,
      summary: enquiry.message || "Consultation enquiry submitted via website.",
    });

    return NextResponse.json({ ok: true, id: enquiry.id }, { status: 201 });
  } catch (err) {
    console.error("[Enquiry API] Error:", err);
    return NextResponse.json(
      { error: "Unable to record your enquiry right now. Please try again or call us directly." },
      { status: 500 }
    );
  }
}
