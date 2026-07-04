export type RetailerType = "delivery" | "online" | "stockist";

export type Retailer = {
  slug: string;
  name: string;
  type: RetailerType;
  url?: string;
  logo?: string;
};

export const retailers: Retailer[] = [
  // ─── Delivery apps ────────────────────────────────────────────────
  {
    slug: "wolt",
    name: "Wolt",
    type: "delivery",
    logo: "/retailers/wolt.svg",
    // TODO: replace with real listing URL
    url: "TODO: https://wolt.com/ka/geo/tbilisi/restaurant/spirtaura",
  },
  {
    slug: "glovo",
    name: "Glovo",
    type: "delivery",
    logo: "/retailers/glovo.svg",
    // TODO: replace with real listing URL
    url: "TODO: https://glovoapp.com/ge/en/tbilisi/spirtaura",
  },
  {
    slug: "bolt-food",
    name: "Bolt Food",
    type: "delivery",
    logo: "/retailers/bolt-food.svg",
    // TODO: replace with real listing URL
    url: "TODO: https://food.bolt.eu/en-GE/tbilisi/spirtaura",
  },
  {
    slug: "veli",
    name: "Veli",
    type: "delivery",
    logo: "/retailers/veli.svg",
    // TODO: replace with real listing URL
    url: "TODO: https://veli.store/spirtaura",
  },

  // ─── Online shop ──────────────────────────────────────────────────
  {
    slug: "gildia-store",
    name: "Gildia.store",
    type: "online",
    logo: "/retailers/gildia.svg",
    url: "https://gildia.store/brand/სპირტაურა",
  },

  // ─── Physical stockists ───────────────────────────────────────────
  {
    slug: "qartuli-saxli",
    name: "ქართული სახლი",
    type: "stockist",
    url: "https://maps.app.goo.gl/ABQsjB8vJVK8Z7TR7",
  },
  {
    slug: "winenottbilisi",
    name: "winenottbilisi",
    type: "stockist",
    url: "https://maps.app.goo.gl/JS4bCZV2r2dkfJwt6",
  },
  {
    slug: "gildia",
    name: "Gildia",
    type: "stockist",
    url: "https://maps.app.goo.gl/jisRo6gd3cew9cJn7",
  },
];

export function getRetailersByType(type: RetailerType): Retailer[] {
  return retailers.filter(
    (r) => r.type === type && r.url && !r.url.startsWith("TODO:"),
  );
}

export function getAllRetailersByType(type: RetailerType): Retailer[] {
  return retailers.filter((r) => r.type === type);
}
