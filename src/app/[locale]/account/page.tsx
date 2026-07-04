import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SignInForm from "@/components/account/SignInForm";
import SignOutButton from "@/components/account/SignOutButton";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatGel } from "@/lib/format";
import type { OrderStatus } from "@/lib/supabase/types";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });
  return { title: t("pageTitle"), robots: { index: false } };
}

type OrderListRow = {
  order_number: string;
  status: OrderStatus;
  total_gel: number;
  created_at: string;
};

export default async function AccountPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });

  if (!isSupabaseConfigured()) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center">
        <h1 className="font-heading text-4xl mb-4">{t("pageTitle")}</h1>
        <span className="gold-divider mx-auto" />
        <p className="mt-6 text-charcoal/60">{t("notConfigured")}</p>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h1 className="font-heading text-4xl mb-4">{t("signInTitle")}</h1>
          <span className="gold-divider mx-auto" />
          <p className="mt-6 text-charcoal/60 text-sm leading-relaxed">{t("signInHint")}</p>
        </div>
        <SignInForm />
      </div>
    );
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("order_number, status, total_gel, created_at")
    .order("created_at", { ascending: false });

  const dateFormatter = new Intl.DateTimeFormat(locale === "ka" ? "ka-GE" : "en-GB", {
    dateStyle: "medium",
  });

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <h1 className="font-heading text-4xl mb-4">{t("pageTitle")}</h1>
        <span className="gold-divider mx-auto" />
        <p className="mt-4 text-sm text-charcoal/60">{user.email}</p>
      </div>

      <h2 className="font-heading text-2xl mb-5">{t("ordersTitle")}</h2>
      {!orders || orders.length === 0 ? (
        <p className="text-charcoal/55 text-sm">{t("noOrders")}</p>
      ) : (
        <ul className="divide-y divide-charcoal/8 border border-charcoal/12 bg-white/60">
          {(orders as OrderListRow[]).map((order) => (
            <li key={order.order_number} className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{order.order_number}</p>
                <p className="text-xs text-charcoal/50 mt-0.5">
                  {dateFormatter.format(new Date(order.created_at))}
                </p>
              </div>
              <div className="text-right">
                <p className="tabular-nums text-sm">{formatGel(Number(order.total_gel))}</p>
                <p className="text-xs text-gold mt-0.5 tracking-wide uppercase">
                  {t(`statuses.${order.status}`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 text-center">
        <SignOutButton />
      </div>
    </div>
  );
}
