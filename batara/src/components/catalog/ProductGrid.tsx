"use client";

import { useState } from "react";
import { Product } from "@/types/product";
import ProductCard from "./ProductCard";
import FadeInOnScroll from "@/components/animations/FadeInOnScroll";

interface ProductGridProps {
  products: Product[];
  categories: string[];
}

export default function ProductGrid({ products, categories }: ProductGridProps) {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-12 justify-center">
        {["All", ...categories].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 text-xs tracking-[0.2em] uppercase border transition-all duration-300 ${
              activeCategory === cat
                ? "bg-gold text-navy border-gold"
                : "border-ivory/20 text-ivory/60 hover:border-gold/40 hover:text-gold"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-ivory/40 text-lg">No products found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filtered.map((product, i) => (
            <FadeInOnScroll key={product.id} delay={i * 0.05}>
              <ProductCard product={product} />
            </FadeInOnScroll>
          ))}
        </div>
      )}
    </div>
  );
}
