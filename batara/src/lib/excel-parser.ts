import ExcelJS from "exceljs";
import { v4 as uuid } from "uuid";
import { Product, ExcelRow } from "@/types/product";
import { generateSlug } from "./slug";
import { formatPrice } from "./config";

const HEADER_MAP: Record<string, keyof ExcelRow> = {
  name: "name",
  product: "name",
  "product name": "name",
  category: "category",
  collection: "collection",
  description: "description",
  price: "price",
  material: "material",
  fabric: "material",
  sizes: "sizes",
  size: "sizes",
  colors: "colors",
  color: "colors",
  featured: "featured",
  image: "imagePrompt",
  "image prompt": "imagePrompt",
  imageprompt: "imagePrompt",
  prompt: "imagePrompt",
};

function normalizeHeader(header: string): keyof ExcelRow | undefined {
  const key = header.toLowerCase().trim();
  return HEADER_MAP[key];
}

function parseBool(val: unknown): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const lower = val.toLowerCase().trim();
    return lower === "true" || lower === "yes" || lower === "1" || lower === "y";
  }
  if (typeof val === "number") return val !== 0;
  return false;
}

export async function parseExcelBuffer(buffer: Buffer): Promise<Product[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
  const worksheet = workbook.getWorksheet(1);
  if (!worksheet) throw new Error("No worksheet found in Excel file");

  const headerRow = worksheet.getRow(1);
  const columnMap = new Map<number, keyof ExcelRow>();

  headerRow.eachCell((cell, colNumber) => {
    const val = String(cell.value || "");
    const mapped = normalizeHeader(val);
    if (mapped) columnMap.set(colNumber, mapped);
  });

  if (!columnMap.size) {
    throw new Error("Could not map any Excel columns. Expected: Name, Category, Description, Price");
  }

  const products: Product[] = [];
  const now = new Date().toISOString();

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;

    const raw: Partial<ExcelRow> = {};
    columnMap.forEach((field, colNumber) => {
      const cell = row.getCell(colNumber);
      raw[field] = cell.value as never;
    });

    if (!raw.name || !raw.category) return;

    const name = String(raw.name).trim();
    const price = Number(raw.price) || 0;
    const imageUrl = raw.imagePrompt ? String(raw.imagePrompt).trim() : "";

    const product: Product = {
      id: uuid(),
      slug: generateSlug(name),
      name,
      category: String(raw.category).trim(),
      collection: raw.collection ? String(raw.collection).trim() : undefined,
      description: raw.description ? String(raw.description).trim() : "",
      price,
      priceFormatted: formatPrice(price),
      material: raw.material ? String(raw.material).trim() : undefined,
      sizes: raw.sizes
        ? String(raw.sizes).split(",").map((s) => s.trim()).filter(Boolean)
        : undefined,
      colors: raw.colors
        ? String(raw.colors).split(",").map((s) => s.trim()).filter(Boolean)
        : undefined,
      images: imageUrl ? [{
        url: imageUrl,
        alt: name,
        isPrimary: true,
        generatedByAI: false,
      }] : [],
      featured: parseBool(raw.featured),
      order: rowNumber - 1,
      status: "active",
      imageGenerated: !!imageUrl,
      imagePrompt: undefined,
      createdAt: now,
      updatedAt: now,
    };

    products.push(product);
  });

  return products;
}
