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
  image: string;
  whereToBuyUrl?: string;
};

export const products: Product[] = [
  // ─── Chacha ───────────────────────────────────────────────────────
  {
    slug: "chacha-classic",
    category: "chacha",
    name: { ka: "ჭაჭა", en: "Classic Chacha" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 55,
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
    abv: 43,
    image: "/products/gin.png",
  },

  // ─── Absinthe ─────────────────────────────────────────────────────
  {
    slug: "absinthe-green",
    category: "absinthe",
    name: { ka: "აბსენტი", en: "Absinthe" },
    shortDescription: {
      ka: "",
      en: "",
    },
    abv: 65,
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
