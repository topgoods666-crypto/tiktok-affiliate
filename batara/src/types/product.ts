export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  collection?: string;
  description: string;
  price: number;
  priceFormatted: string;
  material?: string;
  sizes?: string[];
  colors?: string[];
  images: ProductImage[];
  featured: boolean;
  order: number;
  status: "active" | "draft" | "archived";
  imageGenerated: boolean;
  imagePrompt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  isPrimary: boolean;
  generatedByAI: boolean;
}

export interface ExcelRow {
  name: string;
  category: string;
  collection?: string;
  description: string;
  price: number;
  material?: string;
  sizes?: string;
  colors?: string;
  featured?: boolean | string;
  imagePrompt?: string;
}
