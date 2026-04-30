import fs from "fs/promises";
import path from "path";
import { Product } from "@/types/product";

const DATA_PATH = path.join(process.cwd(), "src/data/products.json");

export async function getProducts(): Promise<Product[]> {
  const data = await fs.readFile(DATA_PATH, "utf-8");
  return JSON.parse(data) as Product[];
}

export async function getProductBySlug(
  slug: string
): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await getProducts();
  return products
    .filter((p) => p.featured && p.status === "active")
    .sort((a, b) => a.order - b.order);
}

export async function getActiveProducts(): Promise<Product[]> {
  const products = await getProducts();
  return products
    .filter((p) => p.status === "active")
    .sort((a, b) => a.order - b.order);
}

export async function getCategories(): Promise<string[]> {
  const products = await getProducts();
  return [...new Set(products.map((p) => p.category))];
}

export async function saveProducts(products: Product[]): Promise<void> {
  await fs.writeFile(DATA_PATH, JSON.stringify(products, null, 2), "utf-8");
}

export async function addProducts(newProducts: Product[]): Promise<Product[]> {
  const existing = await getProducts();
  const merged = [...existing];

  for (const np of newProducts) {
    const idx = merged.findIndex(
      (p) => p.name === np.name && p.category === np.category
    );
    if (idx >= 0) {
      merged[idx] = { ...merged[idx], ...np, id: merged[idx].id, updatedAt: new Date().toISOString() };
    } else {
      merged.push(np);
    }
  }

  await saveProducts(merged);
  return merged;
}

export async function updateProduct(
  id: string,
  data: Partial<Product>
): Promise<Product | null> {
  const products = await getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx < 0) return null;

  products[idx] = { ...products[idx], ...data, updatedAt: new Date().toISOString() };
  await saveProducts(products);
  return products[idx];
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  await saveProducts(filtered);
  return true;
}
