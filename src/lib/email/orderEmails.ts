import { Resend } from "resend";
import { formatGel } from "@/lib/format";
import { bankTransferDetails } from "@content/payment";
import { site } from "@content/site";
import type { PaymentMethod } from "@/lib/supabase/types";

/**
 * Transactional order emails via Resend. Env-gated like submitInquiry():
 * without RESEND_API_KEY the email is logged to the server console so the
 * order flow never fails on email delivery.
 */

export type OrderEmailData = {
  locale: "ka" | "en";
  orderNumber: string;
  customerName: string;
  email: string;
  items: Array<{ name: string; sizeMl: number | null; qty: number; unitPriceGel: number }>;
  subtotalGel: number;
  shippingFeeGel: number;
  discountGel: number;
  totalGel: number;
  paymentMethod: PaymentMethod;
};

const T = {
  ka: {
    subject: (n: string) => `თქვენი შეკვეთა ${n} — Spirtaura`,
    greeting: (name: string) => `გამარჯობა, ${name},`,
    thanks: "გმადლობთ შეკვეთისთვის! დეტალები:",
    order: "შეკვეთა",
    subtotal: "ჯამი",
    shipping: "მიწოდება",
    discount: "ფასდაკლება",
    total: "სულ",
    free: "უფასო",
    payment: "გადახდა",
    methods: {
      tbc_ipay: "ბარათით (TBC ipay) — გადახდილია",
      bank_transfer: "საბანკო გადარიცხვა",
      cod: "კურიერთან გადახდა (ნაღდი/ბარათი)",
    },
    bankIntro: "გთხოვთ, გადარიცხოთ თანხა შემდეგ ანგარიშზე:",
    idCheck:
      "შეხსენება: მიწოდებისას კურიერმა შესაძლოა მოითხოვოს პირადობის დამადასტურებელი დოკუმენტი (18+).",
    signoff: "Spirtaura — კრაფტ დისტილერია თბილისის გულში",
  },
  en: {
    subject: (n: string) => `Your order ${n} — Spirtaura`,
    greeting: (name: string) => `Hello ${name},`,
    thanks: "Thank you for your order! Here are the details:",
    order: "Order",
    subtotal: "Subtotal",
    shipping: "Shipping",
    discount: "Discount",
    total: "Total",
    free: "Free",
    payment: "Payment",
    methods: {
      tbc_ipay: "Card (TBC ipay) — paid",
      bank_transfer: "Bank transfer",
      cod: "Pay on delivery (cash/card)",
    },
    bankIntro: "Please transfer the total to the following account:",
    idCheck:
      "Reminder: the courier may ask for ID on delivery to confirm legal drinking age (18+).",
    signoff: "Spirtaura — craft distillery in the heart of Tbilisi",
  },
} as const;

export function buildOrderConfirmationText(data: OrderEmailData): string {
  const t = T[data.locale];
  const lines: string[] = [
    t.greeting(data.customerName),
    "",
    t.thanks,
    "",
    `${t.order}: ${data.orderNumber}`,
    "",
    ...data.items.map(
      (i) =>
        `  ${i.qty} × ${i.name}${i.sizeMl ? ` (${i.sizeMl}ml)` : ""} — ${formatGel(
          i.unitPriceGel * i.qty,
        )}`,
    ),
    "",
    `${t.subtotal}: ${formatGel(data.subtotalGel)}`,
    `${t.shipping}: ${data.shippingFeeGel === 0 ? t.free : formatGel(data.shippingFeeGel)}`,
  ];
  if (data.discountGel > 0) lines.push(`${t.discount}: −${formatGel(data.discountGel)}`);
  lines.push(`${t.total}: ${formatGel(data.totalGel)}`, "");
  lines.push(`${t.payment}: ${t.methods[data.paymentMethod]}`);

  if (data.paymentMethod === "bank_transfer") {
    lines.push(
      "",
      t.bankIntro,
      `  ${bankTransferDetails.beneficiary}`,
      `  ${bankTransferDetails.bank}`,
      `  IBAN: ${bankTransferDetails.iban}`,
      `  ${bankTransferDetails.referenceHint[data.locale]}: ${data.orderNumber}`,
    );
  }

  lines.push("", t.idCheck, "", t.signoff);
  return lines.join("\n");
}

export async function sendOrderConfirmation(data: OrderEmailData): Promise<void> {
  const t = T[data.locale];
  const text = buildOrderConfirmationText(data);
  const apiKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.CONTACT_TO_EMAIL ?? site.email;

  if (!apiKey) {
    console.log(`[orderEmails] (no RESEND_API_KEY) would send to ${data.email}:\n${text}`);
    return;
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    // TODO: switch to a verified sending domain once spirtaura.com is in Resend
    from: "Spirtaura <noreply@spirtaura.com>",
    to: data.email,
    bcc: ownerEmail,
    subject: t.subject(data.orderNumber),
    text,
  });
}
