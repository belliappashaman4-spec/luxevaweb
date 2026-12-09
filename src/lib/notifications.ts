import { getSiteSettings } from "./db";

export interface LeadNotificationPayload {
  channel: "contact_form" | "chatbot";
  customerName: string;
  phone: string;
  email: string;
  projectType: string;
  location: string;
  budget: string;
  summary: string;
}

/**
 * Dispatches email and optional WhatsApp notifications asynchronously without ever
 * blocking or failing database persistence.
 */
export async function dispatchLeadNotifications(
  payload: LeadNotificationPayload
): Promise<{ emailSent: boolean; whatsappSent: boolean }> {
  let emailSent = false;
  let whatsappSent = false;

  try {
    const settings = await getSiteSettings();
    const toEmail = process.env.BUSINESS_NOTIFICATION_EMAIL || settings.email;
    const resendKey = process.env.RESEND_API_KEY;

    if (resendKey && toEmail) {
      const subject =
        payload.channel === "chatbot"
          ? `[LuxevaCare AI Concierge] New Lead: ${payload.customerName || payload.phone}`
          : `[LuxevaCare Enquiry] ${payload.projectType} — ${payload.customerName}`;

      const html = `
        <div style="font-family: Georgia, serif; color: #163A5F; max-width: 600px; padding: 24px; background: #F7F8FA; border-top: 3px solid #1F598E;">
          <p style="font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #A82328;">LuxevaCare Studio Notification</p>
          <h2 style="font-weight: 400; margin: 8px 0 20px;">${subject}</h2>
          <table style="width: 100%; font-family: sans-serif; font-size: 14px; border-collapse: collapse;">
            <tr><td style="padding: 8px 0; color: #4A607A;">Client Name</td><td style="padding: 8px 0;"><strong>${payload.customerName || "Not provided"}</strong></td></tr>
            <tr><td style="padding: 8px 0; color: #4A607A;">Phone</td><td style="padding: 8px 0;">${payload.phone || "Not provided"}</td></tr>
            <tr><td style="padding: 8px 0; color: #4A607A;">Email</td><td style="padding: 8px 0;">${payload.email || "Not provided"}</td></tr>
            <tr><td style="padding: 8px 0; color: #4A607A;">Service / Project</td><td style="padding: 8px 0;">${payload.projectType || "Interior Consultation"}</td></tr>
            <tr><td style="padding: 8px 0; color: #4A607A;">Location</td><td style="padding: 8px 0;">${payload.location || "Bengaluru"}</td></tr>
            <tr><td style="padding: 8px 0; color: #4A607A;">Estimated Budget</td><td style="padding: 8px 0;">${payload.budget || "To be discussed"}</td></tr>
          </table>
          <div style="margin-top: 20px; padding: 16px; background: #FFFFFF; border-left: 2px solid #A82328; font-family: sans-serif; font-size: 14px;">
            ${payload.summary}
          </div>
        </div>
      `;

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.NOTIFICATION_FROM_EMAIL || "LuxevaCare Concierge <concierge@luxevacare.com>",
          to: [toEmail],
          subject,
          html,
        }),
      });
      emailSent = res.ok;
    }
  } catch (err) {
    console.warn("[LuxevaCare Notifications] Email notification skipped/failed:", err);
  }

  try {
    const waWebhook = process.env.WHATSAPP_WEBHOOK_URL;
    const waToken = process.env.WHATSAPP_API_TOKEN;
    if (waWebhook && waToken) {
      const res = await fetch(waWebhook, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${waToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source: "luxevacare",
          event: payload.channel,
          lead: payload,
        }),
      });
      whatsappSent = res.ok;
    }
  } catch (err) {
    console.warn("[LuxevaCare Notifications] WhatsApp webhook skipped/failed:", err);
  }

  return { emailSent, whatsappSent };
}
