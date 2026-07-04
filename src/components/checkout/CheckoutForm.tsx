"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { placeOrder, type PlaceOrderResult } from "@/server/actions/placeOrder";
import { formatGel } from "@/lib/format";
import type { LocalizedText, PaymentMethod } from "@/lib/supabase/types";

export type CheckoutZone = {
  slug: string;
  name: LocalizedText;
  feeGel: number;
  freeAboveGel: number | null;
  eta: LocalizedText;
};

type Props = {
  zones: CheckoutZone[];
  tbcAvailable: boolean;
  commerceEnabled: boolean;
};

const inputClass =
  "w-full border border-charcoal/20 bg-white px-4 py-3.5 text-base focus:border-gold focus:outline-none transition-colors";

export default function CheckoutForm({ zones, tbcAvailable, commerceEnabled }: Props) {
  const t = useTranslations("Checkout");
  const locale = useLocale() as "ka" | "en";
  const router = useRouter();
  const { lines, subtotal, clear, hydrated } = useCart();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zoneSlug, setZoneSlug] = useState(zones[0]?.slug ?? "");
  const [note, setNote] = useState("");
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    tbcAvailable ? "tbc_ipay" : "cod",
  );
  const [error, setError] = useState<string | null>(null);

  const zone = zones.find((z) => z.slug === zoneSlug);
  const shippingFee = useMemo(() => {
    if (!zone) return 0;
    if (zone.freeAboveGel !== null && subtotal >= zone.freeAboveGel) return 0;
    return zone.feeGel;
  }, [zone, subtotal]);
  const total = subtotal + shippingFee;

  if (!commerceEnabled) {
    return (
      <p className="text-center text-charcoal/60 py-16">{t("errors.not_configured")}</p>
    );
  }

  if (hydrated && lines.length === 0) {
    return (
      <div className="text-center py-16 space-y-6">
        <p className="text-charcoal/60">{t("emptyCart")}</p>
        <Link
          href="/products"
          className="inline-block bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
        >
          {t("browseProducts")}
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (!ageConfirmed) {
      setError(t("errors.age"));
      return;
    }
    const honeypot =
      (new FormData(e.currentTarget).get("company") as string | null) ?? undefined;

    startTransition(async () => {
      let result: PlaceOrderResult;
      try {
        result = await placeOrder({
          items: lines.map((l) => ({ variantId: l.variantId, qty: l.qty })),
          name,
          email,
          phone,
          address,
          city,
          zoneSlug,
          note: note || undefined,
          ageConfirmed,
          paymentMethod,
          locale,
          company: honeypot,
        });
      } catch {
        setError(t("errors.unknown"));
        return;
      }

      if (!result.ok) {
        setError(t(`errors.${result.error}`));
        return;
      }
      if (result.kind === "redirect") {
        clear();
        window.location.assign(result.url);
        return;
      }
      try {
        sessionStorage.setItem("spirtaura_last_order", JSON.stringify(result.summary));
      } catch {
        /* confirmation page falls back to the generic message */
      }
      clear();
      router.push("/checkout/confirmation");
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start"
    >
      <div className="space-y-10">
        {/* ── Contact ─────────────────────────────────────────────── */}
        <section>
          <h2 className="font-heading text-2xl mb-5">{t("contactTitle")}</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="co-name" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
                {t("nameLabel")} *
              </label>
              <input id="co-name" required autoComplete="name" value={name}
                onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="co-email" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
                  {t("emailLabel")} *
                </label>
                <input id="co-email" type="email" required autoComplete="email" inputMode="email"
                  value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="co-phone" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
                  {t("phoneLabel")} *
                </label>
                <input id="co-phone" type="tel" required autoComplete="tel" inputMode="tel"
                  placeholder="+995 5__ ___ ___" value={phone}
                  onChange={(e) => setPhone(e.target.value)} className={inputClass} />
              </div>
            </div>
            {/* Honeypot — hidden from humans */}
            <input type="text" name="company" tabIndex={-1} autoComplete="off"
              className="hidden" aria-hidden="true" />
          </div>
        </section>

        {/* ── Delivery ────────────────────────────────────────────── */}
        <section>
          <h2 className="font-heading text-2xl mb-5">{t("shippingTitle")}</h2>
          <div className="space-y-4">
            {/* Zone — big radio cards, no dropdown (§6 mobile checkout) */}
            <fieldset>
              <legend className="block text-xs tracking-widest uppercase text-charcoal/50 mb-2">
                {t("zoneLabel")} *
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {zones.map((z) => (
                  <label
                    key={z.slug}
                    className={`flex items-start gap-3 border px-4 py-3.5 cursor-pointer transition-colors ${
                      zoneSlug === z.slug
                        ? "border-gold bg-gold/5"
                        : "border-charcoal/15 hover:border-charcoal/35"
                    }`}
                  >
                    <input type="radio" name="zone" value={z.slug}
                      checked={zoneSlug === z.slug}
                      onChange={() => setZoneSlug(z.slug)}
                      className="mt-1 accent-[#C0A050]" />
                    <span>
                      <span className="block text-sm font-medium">{z.name[locale]}</span>
                      <span className="block text-xs text-charcoal/50 mt-0.5">
                        {z.eta[locale]} · {z.feeGel === 0 ? t("freeShipping") : formatGel(z.feeGel)}
                        {z.freeAboveGel !== null &&
                          ` · ${t("freeAbove", { amount: formatGel(z.freeAboveGel) })}`}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label htmlFor="co-address" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
                {t("addressLabel")} *
              </label>
              <input id="co-address" required autoComplete="street-address" value={address}
                onChange={(e) => setAddress(e.target.value)} className={inputClass}
                placeholder={t("addressPlaceholder")} />
            </div>
            <div>
              <label htmlFor="co-city" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
                {t("cityLabel")} *
              </label>
              <input id="co-city" required autoComplete="address-level2" value={city}
                onChange={(e) => setCity(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="co-note" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
                {t("noteLabel")}
              </label>
              <textarea id="co-note" rows={2} value={note}
                onChange={(e) => setNote(e.target.value)} className={inputClass} />
            </div>
          </div>
        </section>

        {/* ── Payment ─────────────────────────────────────────────── */}
        <section>
          <h2 className="font-heading text-2xl mb-5">{t("paymentTitle")}</h2>
          <fieldset className="space-y-2.5">
            <legend className="sr-only">{t("paymentTitle")}</legend>
            {(
              [
                ...(tbcAvailable ? (["tbc_ipay"] as const) : []),
                "cod",
                "bank_transfer",
              ] as PaymentMethod[]
            ).map((method) => (
              <label
                key={method}
                className={`flex items-start gap-3 border px-4 py-3.5 cursor-pointer transition-colors ${
                  paymentMethod === method
                    ? "border-gold bg-gold/5"
                    : "border-charcoal/15 hover:border-charcoal/35"
                }`}
              >
                <input type="radio" name="payment" value={method}
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                  className="mt-1 accent-[#C0A050]" />
                <span>
                  <span className="block text-sm font-medium">{t(`methods.${method}`)}</span>
                  <span className="block text-xs text-charcoal/50 mt-0.5">
                    {t(`methodDescriptions.${method}`)}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
        </section>

        {/* ── Age confirmation (legal, §2) ─────────────────────────── */}
        <section className="border border-charcoal/15 bg-cream-dark/60 px-5 py-4 space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={ageConfirmed}
              onChange={(e) => setAgeConfirmed(e.target.checked)}
              className="mt-1 h-5 w-5 accent-[#C0A050]"
            />
            <span className="text-sm leading-relaxed">{t("ageConfirmLabel")}</span>
          </label>
          <p className="text-xs text-charcoal/55 leading-relaxed">{t("idCheckNotice")}</p>
        </section>
      </div>

      {/* ── Order summary ──────────────────────────────────────────── */}
      <aside className="lg:sticky lg:top-28 border border-charcoal/12 bg-white/60 p-6 space-y-5">
        <h2 className="font-heading text-xl">{t("summaryTitle")}</h2>
        <ul className="space-y-3">
          {lines.map((line) => (
            <li key={line.variantId} className="flex items-center gap-3 text-sm">
              <div className="relative w-10 h-14 shrink-0 bg-cream-dark">
                <Image src={line.image} alt="" fill sizes="40px" className="object-cover" />
              </div>
              <span className="flex-1 min-w-0 truncate">
                {line.qty} × {line.name[locale]}
              </span>
              <span className="tabular-nums">{formatGel(line.priceGel * line.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-charcoal/10 pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-charcoal/60">{t("subtotal")}</span>
            <span className="tabular-nums">{formatGel(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-charcoal/60">{t("shipping")}</span>
            <span className="tabular-nums">
              {shippingFee === 0 ? t("freeShipping") : formatGel(shippingFee)}
            </span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-charcoal/10">
            <span className="text-xs tracking-widest uppercase">{t("total")}</span>
            <span className="font-heading text-2xl tabular-nums">{formatGel(total)}</span>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending || lines.length === 0}
          className="w-full bg-charcoal text-cream py-4 text-xs tracking-widest uppercase font-semibold hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? t("placing") : t("placeOrder")}
        </button>
        <p className="text-[11px] text-charcoal/45 text-center leading-relaxed">
          {t("secureNote")}
        </p>
      </aside>
    </form>
  );
}
