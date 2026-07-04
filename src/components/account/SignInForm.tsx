"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/** Passwordless email magic-link sign-in (Supabase OTP). */
export default function SignInForm() {
  const t = useTranslations("Account");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/${locale}/account`,
        },
      });
      setState(error ? "error" : "sent");
    } catch {
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <p className="text-center text-charcoal/70 bg-gold/10 border border-gold/30 px-6 py-5 text-sm leading-relaxed">
        {t("linkSent", { email })}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="signin-email" className="block text-xs tracking-widest uppercase text-charcoal/50 mb-1.5">
          {t("emailLabel")}
        </label>
        <input
          id="signin-email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-charcoal/20 bg-white px-4 py-3.5 text-base focus:border-gold focus:outline-none transition-colors"
          placeholder="you@example.com"
        />
      </div>
      {state === "error" && (
        <p role="alert" className="text-sm text-red-700">
          {t("sendError")}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="w-full bg-charcoal text-cream py-4 text-xs tracking-widest uppercase font-semibold hover:bg-gold transition-colors disabled:opacity-50"
      >
        {state === "sending" ? t("sending") : t("sendLink")}
      </button>
    </form>
  );
}
