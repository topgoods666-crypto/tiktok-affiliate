import fs from "fs/promises";
import path from "path";
import { Product } from "@/types/product";
import { config } from "./config";

const IMAGES_DIR = path.join(process.cwd(), "public/images/products");

export interface GenerationResult {
  productId: string;
  status: "success" | "failed";
  url?: string;
  error?: string;
}

function buildPrompt(product: Product): string {
  if (product.imagePrompt) return product.imagePrompt;

  return [
    `High-end fashion lookbook photo of a luxury Indonesian menswear ${product.category.toLowerCase()}.`,
    `Product: ${product.name}.`,
    product.material ? `Material: ${product.material}.` : "",
    product.colors?.length ? `Colors: ${product.colors.join(", ")}.` : "",
    "Studio lighting, dark moody background, editorial style, no logos or text.",
    "Professional fashion photography, 3:4 aspect ratio.",
  ]
    .filter(Boolean)
    .join(" ");
}

export async function generateProductImage(
  product: Product
): Promise<GenerationResult> {
  const { url: apiUrl, key: apiKey } = config.imageApi;

  if (!apiKey || apiKey === "" || apiUrl.includes("placeholder") || apiUrl.includes("localhost")) {
    return generatePlaceholderImage(product);
  }

  try {
    const prompt = buildPrompt(product);

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: config.imageApi.model,
        prompt,
        size: "768x1024",
        n: 1,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return { productId: product.id, status: "failed", error: errText };
    }

    const data = await response.json();
    const imageUrl = data.data?.[0]?.url || data.url || data.image_url;

    if (!imageUrl) {
      return { productId: product.id, status: "failed", error: "No image URL in response" };
    }

    const imageResponse = await fetch(imageUrl);
    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
    const filename = `${product.slug}-${Date.now()}.webp`;
    const filepath = path.join(IMAGES_DIR, filename);
    await fs.writeFile(filepath, imageBuffer);

    return {
      productId: product.id,
      status: "success",
      url: `/images/products/${filename}`,
    };
  } catch (err) {
    return {
      productId: product.id,
      status: "failed",
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

async function generatePlaceholderImage(
  product: Product
): Promise<GenerationResult> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <rect width="600" height="800" fill="#1a2a4a"/>
  <text x="300" y="360" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#c9a84c" opacity="0.8">${escapeXml(product.name)}</text>
  <text x="300" y="400" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#f5f0e8" opacity="0.4">${escapeXml(product.category)}</text>
  <text x="300" y="440" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#f5f0e8" opacity="0.2">AI Image Pending</text>
</svg>`;

  const filename = `${product.slug}-placeholder.svg`;
  const filepath = path.join(IMAGES_DIR, filename);
  await fs.writeFile(filepath, svg, "utf-8");

  return {
    productId: product.id,
    status: "success",
    url: `/images/products/${filename}`,
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
