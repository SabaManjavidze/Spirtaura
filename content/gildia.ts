import { retailers } from "./retailers";

const gildiaBrandPage =
  retailers.find((r) => r.slug === "gildia-store")?.url ??
  "https://gildia.store";

/**
 * Products orderable online via Gildia.store, keyed by catalog slug.
 * A product listed here gets an "Order on Gildia.store" button on its
 * detail page; products absent from this map render the
 * "available at our shop" card instead.
 *
 * TODO (owner): replace the brand-page URL with each product's exact
 * Gildia listing URL.
 *
 * TODO (owner): Gildia also lists a "rye" — the catalog has no rye vodka
 * (only wheat/barley/corn + Versus Premium Rye). Add the right slug here
 * once it exists, e.g. "vodka-rye": "<listing url>".
 */
export const gildiaProductUrls: Record<string, string> = {
  "versus-premium-rye": "",
  "vodka-corn": "https://gildia.store/en/product/სპირტაურა-სიმინდი",
  "vodka-barley": "https://gildia.store/en/product/სპირტაურა-ქერი",
  // TODO (owner): replace with the exact wheat-vodka listing URL
  "vodka-wheat": gildiaBrandPage,
  "chacha": "https://gildia.store/en/product/სპირტაურა-ჭაჭა",
};
