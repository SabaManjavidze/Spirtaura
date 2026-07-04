/**
 * TBC ipay (TPAY) integration — hosted redirect flow, so card data never
 * touches our servers (PCI guardrail, §2).
 *
 * Env-gated: without the TBC_IPAY_* vars, isTbcConfigured() is false and
 * checkout only offers bank-transfer / cash-on-delivery.
 *
 * API reference: https://developers.tbcbank.ge/docs/checkout-api-overview
 * TODO (owner): verify request/response field names against the current TBC
 * checkout docs once sandbox merchant credentials are issued — this module
 * was written against the public v1 TPAY documentation.
 */

const DEFAULT_BASE_URL = "https://api.tbcbank.ge";

type TbcEnv = {
  baseUrl: string;
  apiKey: string;
  clientId: string;
  clientSecret: string;
};

function getTbcEnv(): TbcEnv | null {
  const apiKey = process.env.TBC_IPAY_API_KEY;
  const clientId = process.env.TBC_IPAY_CLIENT_ID;
  const clientSecret = process.env.TBC_IPAY_CLIENT_SECRET;
  if (!apiKey || !clientId || !clientSecret) return null;
  return {
    baseUrl: process.env.TBC_IPAY_BASE_URL ?? DEFAULT_BASE_URL,
    apiKey,
    clientId,
    clientSecret,
  };
}

export function isTbcConfigured(): boolean {
  return getTbcEnv() !== null;
}

/** OAuth client-credentials token (short-lived; fetched per operation). */
async function getAccessToken(env: TbcEnv): Promise<string> {
  const res = await fetch(`${env.baseUrl}/v1/tpay/access-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      apikey: env.apiKey,
    },
    body: new URLSearchParams({
      client_Id: env.clientId,
      client_secret: env.clientSecret,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`TBC token request failed: ${res.status} ${await res.text()}`);
  }
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("TBC token response missing access_token");
  return json.access_token;
}

export type TbcPayment = {
  paymentId: string;
  approvalUrl: string;
};

export async function createTbcPayment(args: {
  amountGel: number;
  orderNumber: string;
  returnUrl: string;
  description?: string;
}): Promise<TbcPayment> {
  const env = getTbcEnv();
  if (!env) throw new Error("TBC ipay is not configured");
  const token = await getAccessToken(env);

  const res = await fetch(`${env.baseUrl}/v1/tpay/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: env.apiKey,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      amount: {
        currency: "GEL",
        total: Math.round(args.amountGel * 100) / 100,
      },
      returnurl: args.returnUrl,
      merchantPaymentId: args.orderNumber,
      description: args.description,
      // Card payments only; card data stays on TBC's hosted page.
      methods: [5],
      callbackUrl: process.env.NEXT_PUBLIC_SITE_URL
        ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/payments/tbc/webhook`
        : undefined,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`TBC payment creation failed: ${res.status} ${await res.text()}`);
  }

  const json = (await res.json()) as {
    payId?: string;
    links?: Array<{ rel?: string; uri?: string; href?: string }>;
  };
  const approval = json.links?.find((l) => l.rel === "approval_url");
  const approvalUrl = approval?.uri ?? approval?.href;
  if (!json.payId || !approvalUrl) {
    throw new Error("TBC payment response missing payId/approval_url");
  }
  return { paymentId: json.payId, approvalUrl };
}

export type TbcPaymentStatus = "succeeded" | "failed" | "pending";

export async function getTbcPaymentStatus(paymentId: string): Promise<TbcPaymentStatus> {
  const env = getTbcEnv();
  if (!env) throw new Error("TBC ipay is not configured");
  const token = await getAccessToken(env);

  const res = await fetch(
    `${env.baseUrl}/v1/tpay/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { apikey: env.apiKey, Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );
  if (!res.ok) {
    throw new Error(`TBC status request failed: ${res.status} ${await res.text()}`);
  }
  const json = (await res.json()) as { status?: string };
  const status = (json.status ?? "").toLowerCase();
  if (status === "succeeded") return "succeeded";
  if (["failed", "expired", "cancelled", "canceled", "returned"].includes(status)) {
    return "failed";
  }
  return "pending";
}
