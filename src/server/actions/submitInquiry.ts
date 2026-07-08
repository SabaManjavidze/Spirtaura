"use server";

// tRPC-ready server boundary.
// This function is designed to become a tRPC mutation procedure later;
// keep the signature stable and the logic self-contained.

import { Resend } from "resend";

export type InquiryPayload = {
  name: string;
  business: string;
  email: string;
  phone: string;
  message: string;
  honeypot?: string;
};

export type InquiryResult =
  | { success: true }
  | { success: false; error: string };

export async function submitInquiry(
  payload: InquiryPayload,
): Promise<InquiryResult> {
  // Honeypot: bots fill this hidden field, humans don't.
  if (payload.honeypot) {
    // Return success to not reveal the spam filter.
    return { success: true };
  }

  // Basic server-side validation.
  if (
    !payload.name.trim() ||
    !payload.email.trim() ||
    !payload.message.trim()
  ) {
    return { success: false, error: "Missing required fields" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;

  if (apiKey && toEmail) {
    try {
      const resend = new Resend(apiKey);
      await resend.emails.send({
        // TODO: replace with a verified sending domain once spirtaura.com is set up in Resend
        from: "Spirtaura Website <onboarding@resend.dev>",
        to: toEmail,
        subject: `Wholesale inquiry — ${payload.business || payload.name}`,
        text: [
          `Name:     ${payload.name}`,
          `Business: ${payload.business || "—"}`,
          `Email:    ${payload.email}`,
          `Phone:    ${payload.phone || "—"}`,
          "",
          payload.message,
        ].join("\n"),
      });
      return { success: true };
    } catch (err) {
      console.error("[submitInquiry] Resend error:", err);
      return { success: false, error: "Email delivery failed" };
    }
  }

  // Fallback: log to server console (dev mode or missing env vars).
  console.log("[submitInquiry] New wholesale inquiry (no email configured):", {
    name: payload.name,
    business: payload.business,
    email: payload.email,
    phone: payload.phone,
    message: payload.message,
  });
  return { success: true };
}
