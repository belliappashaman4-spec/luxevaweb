import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  addChatMessage,
  getChatLeadBySession,
  getOrCreateChatSession,
  listChatMessages,
  updateChatLead,
  updateChatSessionConsent,
  upsertChatLead,
} from "@/lib/db";
import { generateConsultantReply } from "@/lib/ai-consultant";
import { dispatchLeadNotifications } from "@/lib/notifications";
import { checkRateLimit, getClientIp, sanitizeText } from "@/lib/security";

const CHAT_COOKIE = "luxevacare_chat_token";

const WELCOME_MESSAGE = `Hello! Welcome to LuxevaCare.

Planning to transform your space? I’m here to help you explore your interior design possibilities.

What are you looking to create?`;

const DEFAULT_QUICK_REPLIES = [
  "Complete Home Interiors",
  "Living Room Design",
  "Modular Kitchen",
  "Bedroom Interiors",
  "Office Interiors",
  "Renovation",
  "Something Else",
];

async function setChatCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(CHAT_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const existingToken = cookieStore.get(CHAT_COOKIE)?.value;
    const session = await getOrCreateChatSession(existingToken);
    if (!existingToken || existingToken !== session.session_token) {
      await setChatCookie(session.session_token);
    }

    let messages = await listChatMessages(session.id);
    if (messages.length === 0) {
      const welcome = await addChatMessage(session.id, "assistant", WELCOME_MESSAGE);
      messages = [welcome];
    }

    const lead = await getChatLeadBySession(session.id);

    return NextResponse.json({
      sessionId: session.id,
      consentGiven: session.consent_given,
      messages,
      hasSubmittedContact: Boolean(lead?.phone || lead?.email),
      quickReplies: messages.length <= 1 ? DEFAULT_QUICK_REPLIES : [],
    });
  } catch (err) {
    console.error("[Chat GET] Error:", err);
    return NextResponse.json({ error: "Unable to initialize consultation session." }, { status: 500 });
  }
}

const chatPostSchema = z.object({
  mode: z.enum(["message", "direct_enquiry", "consent"]).optional().default("message"),
  message: z.string().max(1500).optional().default(""),
  consentGiven: z.boolean().optional(),
  // Direct fallback enquiry form payload
  directLead: z
    .object({
      customer_name: z.string().min(2).max(120),
      phone: z.string().min(7).max(25),
      email: z.string().email().optional().or(z.literal("")),
      project_type: z.string().max(120).optional().default(""),
      location: z.string().max(140).optional().default("Bengaluru"),
      property_type: z.string().max(80).optional().default(""),
      property_size: z.string().max(80).optional().default(""),
      budget: z.string().max(100).optional().default(""),
      expected_start_date: z.string().max(80).optional().default(""),
      requirements: z.string().max(1500).optional().default(""),
    })
    .optional(),
  honeypot: z.string().optional().default(""),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`public:chat:${ip}`, 35, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You're sending messages very quickly. Please pause a moment and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = chatPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid chat request." }, { status: 400 });
    }

    if (parsed.data.honeypot && parsed.data.honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const cookieStore = await cookies();
    const existingToken = cookieStore.get(CHAT_COOKIE)?.value;
    const session = await getOrCreateChatSession(existingToken);
    if (!existingToken || existingToken !== session.session_token) {
      await setChatCookie(session.session_token);
    }

    if (parsed.data.consentGiven !== undefined) {
      await updateChatSessionConsent(session.id, parsed.data.consentGiven);
    }

    if (parsed.data.mode === "consent") {
      return NextResponse.json({ ok: true, consentGiven: Boolean(parsed.data.consentGiven) });
    }

    // Direct structured enquiry fallback inside chatbot (always works even if AI provider fails)
    if (parsed.data.mode === "direct_enquiry" && parsed.data.directLead) {
      const dl = parsed.data.directLead;
      await updateChatSessionConsent(session.id, true);
      const userSummary = `Consultation Request — ${sanitizeText(dl.customer_name, 120)} (${sanitizeText(dl.phone, 25)}): ${sanitizeText(dl.project_type || "Interior Design", 120)} in ${sanitizeText(dl.location || "Bengaluru", 120)}. ${sanitizeText(dl.requirements || "", 800)}`;
      const userMsg = await addChatMessage(session.id, "user", userSummary);

      const { lead } = await upsertChatLead(session.id, {
        customer_name: sanitizeText(dl.customer_name, 120),
        phone: sanitizeText(dl.phone, 25),
        email: sanitizeText(dl.email || "", 160),
        project_type: sanitizeText(dl.project_type || "Complete Home Interiors", 120),
        location: sanitizeText(dl.location || "Bengaluru", 140),
        property_type: sanitizeText(dl.property_type || "", 80),
        property_size: sanitizeText(dl.property_size || "", 80),
        budget: sanitizeText(dl.budget || "", 100),
        expected_start_date: sanitizeText(dl.expected_start_date || "", 80),
        requirements: sanitizeText(dl.requirements || "", 1500),
      });

      const replyText = `Thank you, ${lead.customer_name}. Your consultation enquiry has been received by our Bengaluru design studio. A senior advisor will contact you shortly on ${lead.phone}.`;
      const assistantMsg = await addChatMessage(session.id, "assistant", replyText);

      // Non-blocking external email/WhatsApp dispatch
      void dispatchLeadNotifications({
        channel: "chatbot",
        customerName: lead.customer_name,
        phone: lead.phone,
        email: lead.email,
        projectType: lead.project_type,
        location: lead.location,
        budget: lead.budget,
        summary: lead.requirements || "Submitted via AI Consultant consultation form.",
      }).then((res) => {
        if (res.emailSent || res.whatsappSent) {
          void updateChatLead(lead.id, { notification_sent: true });
        }
      });

      return NextResponse.json({
        sessionId: session.id,
        userMessage: userMsg,
        assistantMessage: assistantMsg,
        quickReplies: ["Explore Projects", "Our Design Process"],
        hasSubmittedContact: true,
        provider: "direct_form",
      });
    }

    // Standard conversational AI message
    const cleanMessage = sanitizeText(parsed.data.message, 1500);
    if (!cleanMessage) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    const existingHistory = await listChatMessages(session.id);
    const existingLead = await getChatLeadBySession(session.id);

    const userMsg = await addChatMessage(session.id, "user", cleanMessage);
    const aiResult = await generateConsultantReply(cleanMessage, existingHistory, existingLead);
    const assistantMsg = await addChatMessage(session.id, "assistant", aiResult.reply);

    // Record/update chat_leads automatically whenever any requirement or contact detail appears
    const { lead, isNewlyCapturedContact } = await upsertChatLead(session.id, aiResult.extracted);

    if (isNewlyCapturedContact) {
      void dispatchLeadNotifications({
        channel: "chatbot",
        customerName: lead.customer_name,
        phone: lead.phone,
        email: lead.email,
        projectType: lead.project_type,
        location: lead.location,
        budget: lead.budget,
        summary: lead.requirements || cleanMessage,
      }).then((res) => {
        if (res.emailSent || res.whatsappSent) {
          void updateChatLead(lead.id, { notification_sent: true });
        }
      });
    }

    return NextResponse.json({
      sessionId: session.id,
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      quickReplies: aiResult.quickReplies,
      hasSubmittedContact: Boolean(lead.phone || lead.email),
      provider: aiResult.usedAiProvider,
    });
  } catch (err) {
    console.error("[Chat POST] Error:", err);
    return NextResponse.json(
      {
        error:
          "Our AI assistant is briefly unavailable. Please use the consultation form right below and your enquiry will reach our studio immediately.",
        fallbackRequired: true,
      },
      { status: 503 }
    );
  }
}
