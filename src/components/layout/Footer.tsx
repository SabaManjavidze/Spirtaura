import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { site } from "@content/site";
import { getRetailersByType } from "@content/retailers";
import RoundedCard from "@/components/ui/RoundedCard";

const NAV_LINKS = [
  { key: "products", href: "/products" },
  { key: "about", href: "/about" },
  { key: "whereToBuy", href: "/where-to-buy" },
  { key: "visit", href: "/visit" },
  { key: "contact", href: "/contact" },
] as const;

export default function Footer() {
  const t = useTranslations("Nav");
  const tf = useTranslations("Footer");

  const year = new Date().getFullYear();
  const deliveryApps = [
    ...getRetailersByType("delivery"),
    ...getRetailersByType("online"),
  ];

  return (
    <footer className="mt-auto px-6 pb-6 pt-10">
      <div className="max-w-6xl mx-auto">
        <RoundedCard variant="charcoal" className="text-cream/70">
          <div className="p-8 sm:p-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand */}
            <div>
              <Link href="/" aria-label="Spirtaura — Home">
                <div className="flex items-center flex-col">
                  <Image
                    src="/logo.png"
                    alt="Spirtaura"
                    width={150}
                    height={40}
                    className="opacity-80 mb-4"
                  />
                  <p className="text-xs text-cream/50 mt-2">{tf("ageStatement")}</p>
                </div>
              </Link>
            </div>

            {/* Navigation */}
            <div>
              <h3 className="text-cream/90 text-xs tracking-widest uppercase mb-4 font-heading">
                {tf("legal")}
              </h3>
              <ul className="space-y-2">
                {NAV_LINKS.map(({ key, href }) => (
                  <li key={key}>
                    <Link
                      href={href}
                      className="text-sm hover:text-cream transition-colors"
                    >
                      {t(key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Find us */}
            <div>
              <h3 className="text-cream/90 text-xs tracking-widest uppercase mb-4 font-heading">
                {tf("findUs")}
              </h3>
              <address className="not-italic text-sm leading-relaxed text-cream/60 space-y-1">
                <p>{site.address.street},</p>
                <p>
                  {site.address.city}, {site.address.country}
                </p>
                {!site.phone.startsWith("TODO") && (
                  <p>
                    <a
                      href={`tel:${site.phone}`}
                      className="hover:text-cream transition-colors"
                    >
                      {site.phone}
                    </a>
                  </p>
                )}
                {!site.email.startsWith("TODO") && (
                  <p>
                    <a
                      href={`mailto:${site.email}`}
                      className="hover:text-cream transition-colors break-all"
                    >
                      {site.email}
                    </a>
                  </p>
                )}
              </address>
            </div>

            {/* Follow us + order online */}
            <div>
              <h3 className="text-cream/90 text-xs tracking-widest uppercase mb-4 font-heading">
                {tf("followUs")}
              </h3>
              <div className="flex gap-4">
                {!site.social.facebook.startsWith("TODO") && (
                  <a
                    href={site.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Spirtaura on Facebook"
                    className="text-cream/50 hover:text-cream transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {!site.social.instagram.startsWith("TODO") && (
                  <a
                    href={site.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Spirtaura on Instagram"
                    className="text-cream/50 hover:text-cream transition-colors"
                  >
                    Instagram
                  </a>
                )}
              </div>
              {!site.tripAdvisorUrl.startsWith("TODO") && (
                <a
                  href={site.tripAdvisorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-cream/50 hover:text-cream transition-colors mt-3 block"
                >
                  TripAdvisor
                </a>
              )}

              {deliveryApps.length > 0 && (
                <>
                  <h3 className="text-cream/90 text-xs tracking-widest uppercase mb-3 mt-6 font-heading">
                    {tf("orderOnline")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {deliveryApps.map((r) => (
                      <a
                        key={r.slug}
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-cream/15 px-4 py-1.5 text-sm text-cream/60 hover:border-gold hover:text-cream transition-colors"
                      >
                        {r.name}
                      </a>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-cream/10 px-8 sm:px-12 py-5 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-cream/40">
            <p>{tf("copyright", { year })}</p>
            <p>
              {tf("responsibleDrinking")} · {tf("ageStatement")}
            </p>
          </div>
        </RoundedCard>
      </div>
    </footer>
  );
}
