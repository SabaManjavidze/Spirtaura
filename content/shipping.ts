/**
 * Shipping zones — data-driven like retailers.ts: only zones with a fee set
 * are offered at checkout, so this grows as courier deals are signed.
 *
 * TODO (owner): all fees, thresholds, and delivery estimates below are
 * PLACEHOLDERS — replace with the real self-delivery rate and courier-partner
 * rate table before launch.
 */

export type ShippingZone = {
  slug: string;
  name: { ka: string; en: string };
  /** Delivery fee in GEL. undefined = zone not yet available at checkout. */
  feeGel?: number;
  /** Order subtotal (GEL) above which delivery is free — the AOV lever (§5). */
  freeAboveGel?: number;
  /** Localized delivery estimate shown at checkout. */
  eta: { ka: string; en: string };
};

export const shippingZones: ShippingZone[] = [
  {
    slug: "tbilisi",
    name: { ka: "თბილისი", en: "Tbilisi" },
    // TODO: real self-delivery rate + free-shipping threshold
    feeGel: 5,
    freeAboveGel: 150,
    eta: { ka: "1-2 სამუშაო დღე", en: "1–2 business days" },
  },
  {
    slug: "kakheti",
    name: { ka: "კახეთი", en: "Kakheti" },
    // TODO: courier partner rate
    feeGel: 10,
    eta: { ka: "2-4 სამუშაო დღე", en: "2–4 business days" },
  },
  {
    slug: "imereti",
    name: { ka: "იმერეთი", en: "Imereti" },
    // TODO: courier partner rate
    feeGel: 10,
    eta: { ka: "2-4 სამუშაო დღე", en: "2–4 business days" },
  },
  {
    slug: "adjara",
    name: { ka: "აჭარა", en: "Adjara" },
    // TODO: courier partner rate
    feeGel: 12,
    eta: { ka: "2-4 სამუშაო დღე", en: "2–4 business days" },
  },
  {
    slug: "rest-of-georgia",
    name: { ka: "დანარჩენი საქართველო", en: "Rest of Georgia" },
    // TODO: courier partner rate
    feeGel: 15,
    eta: { ka: "3-5 სამუშაო დღე", en: "3–5 business days" },
  },
];

/** Zones actually offered at checkout (fee has been set). */
export function getAvailableZones(): ShippingZone[] {
  return shippingZones.filter((z) => z.feeGel !== undefined);
}

export function getZoneBySlug(slug: string): ShippingZone | undefined {
  return getAvailableZones().find((z) => z.slug === slug);
}

/** Delivery fee for a zone given the order subtotal (0 when free-above hit). */
export function shippingFeeFor(zone: ShippingZone, subtotalGel: number): number {
  if (zone.freeAboveGel !== undefined && subtotalGel >= zone.freeAboveGel) return 0;
  return zone.feeGel ?? 0;
}
