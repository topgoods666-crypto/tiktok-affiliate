export const config = {
  brand: {
    name: "BATARA",
    tagline: "Crafted for the Modern Nobleman",
    description:
      "Luxury Indonesian menswear rooted in heritage, designed for the contemporary gentleman.",
  },
  imageApi: {
    url: process.env.IMAGE_API_URL || "http://localhost:3001/generate",
    key: process.env.IMAGE_API_KEY || "",
    model: "image2.0",
  },
  vercel: {
    deployHook: process.env.VERCEL_DEPLOY_HOOK || "",
  },
  admin: {
    password: process.env.ADMIN_PASSWORD || "batara-admin",
  },
  currency: {
    code: "IDR",
    locale: "id-ID",
    symbol: "Rp",
  },
};

export function formatPrice(price: number): string {
  return new Intl.NumberFormat(config.currency.locale, {
    style: "currency",
    currency: config.currency.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}
