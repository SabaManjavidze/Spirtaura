export type ProductCategory =
  | "vodka"
  | "chacha"
  | "versus"
  | "gin"
  | "absinthe";

export type Product = {
  slug: string;
  category: ProductCategory;
  name: { ka: string; en: string };
  shortDescription: { ka: string; en: string };
  longDescription?: { ka: string; en: string };
  abv?: number;
  retail: number;
  wholesale: number;
  image: string;
  whereToBuyUrl?: string;
};

export const products: Product[] = [
  // ─── Chacha ───────────────────────────────────────────────────────
  {
    slug: "chacha",
    category: "chacha",
    name: { ka: "ჭაჭა", en: "Chacha" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 45,
    retail: 39,
    wholesale: 25,
    image: "/products/chacha.jpg",
  },

  // ─── Vodka ────────────────────────────────────────────────────────
  {
    slug: "vodka-wheat",
    category: "vodka",
    name: { ka: "ხორბლის არაყი", en: "Wheat Vodka" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 40,
    retail: 39,
    wholesale: 25,
    image: "/products/wheatvodka.jpg",
  },
  {
    slug: "vodka-barley",
    category: "vodka",
    name: { ka: "ქერის არაყი", en: "Barley Vodka" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 40,
    retail: 39,
    wholesale: 25,
    image: "/products/barleyvodka.jpg",
  },
  {
    slug: "vodka-corn",
    category: "vodka",
    name: { ka: "სიმინდის არაყი", en: "Corn Vodka" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 40,
    retail: 39,
    wholesale: 25,
    image: "/products/cornvodka.jpg",
  },

  // ─── Gin ──────────────────────────────────────────────────────────
  {
    slug: "gin-tbilisi",
    category: "gin",
    name: { ka: "ჯინი", en: "Gin" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 42,
    retail: 39,
    wholesale: 25,
    image: "/products/gin.png",
  },

  // ─── Absinthe ─────────────────────────────────────────────────────
  {
    slug: "absinthe",
    category: "absinthe",
    name: { ka: "აბსენტი", en: "Absinthe" },
    shortDescription: {
      ka: "",
      en: "",
    },
    retail: 95,
    wholesale: 80,
    abv: 74,
    image: "/products/absinthe.png",
  },

  // ─── Versus Premium ───────────────────────────────────────────────
  {
    slug: "versus-premium-rye",
    category: "versus",
    name: { ka: "პრემიუმ ჭვავის არაყი", en: "Versus Premium Rye" },
    shortDescription: {
      ka: "",
      en: "",
    },
    longDescription: {
      ka: "",
      en: "",
    },
    wholesale: 70,
    retail: 85,
    abv: 40,
    image: "/products/versus.jpg",
  },
];

export function getProductsByCategory(category: ProductCategory): Product[] {
  return products.filter((p) => p.category === category);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
