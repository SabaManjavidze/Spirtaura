import Image from "next/image";
import BannerCard from "@/components/ui/BannerCard";
import PillButton from "@/components/ui/PillButton";
import FadeIn from "@/components/ui/FadeIn";

type Props = {
  eyebrow: string;
  /** 2-line headline; use \n for the break. Rendered as the page H1. */
  headline: string;
  tagline: string;
  ctaLabel: string;
};

/**
 * Dark banner directly under the nav: gold rings + tilted bottles right,
 * store-locator pitch left. The "search" is a link only — no geolocation.
 */
export default function StoreLocatorBanner({
  eyebrow,
  headline,
  tagline,
  ctaLabel,
}: Props) {
  return (
    <section className="px-6 pt-6">
      <div className="max-w-6xl mx-auto">
        <BannerCard>
          <div className="relative min-h-[440px] sm:min-h-[480px] flex items-center p-8 sm:p-14">
            {/* Product bottles photo over the ring center (decorative) */}
            <div
              aria-hidden
              className="absolute inset-y-6 right-0 sm:right-6 w-[55%] sm:w-[45%] pointer-events-none select-none"
            >
              <Image
                src="/visit-us.png"
                alt=""
                fill
                loading="eager"
                priority
                sizes="(max-width: 640px) 55vw, (max-width: 1152px) 45vw, 520px"
                className="object-contain object-bottom drop-shadow-[0_16px_32px_rgba(0,0,0,0.45)]"
              />
            </div>

            <FadeIn className="relative max-w-xl">
              <p className="text-xs tracking-widest uppercase text-gold font-bold mb-4">
                {eyebrow}
              </p>
              <h1 className="font-heading font-black text-cream text-5xl sm:text-6xl md:text-7xl leading-[1.05] whitespace-pre-line">
                {headline}
              </h1>
              <p className="mt-5 text-cream/65 text-lg leading-relaxed max-w-md">
                {tagline}
              </p>
              <div className="mt-9">
                <PillButton
                  label={ctaLabel}
                  href="/where-to-buy"
                  variant="cream"
                  badge="dark"
                />
              </div>
            </FadeIn>
          </div>
        </BannerCard>
      </div>
    </section>
  );
}
