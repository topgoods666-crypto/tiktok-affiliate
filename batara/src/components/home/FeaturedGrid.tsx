"use client";

import { Product } from "@/types/product";
import ProductCard from "@/components/catalog/ProductCard";
import FadeInOnScroll from "@/components/animations/FadeInOnScroll";
import Link from "next/link";

interface FeaturedGridProps {
  products: Product[];
}

export default function FeaturedGrid({ products }: FeaturedGridProps) {
  if (products.length === 0) {
    return (
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <FadeInOnScroll>
            <p className="text-gold/60 text-sm tracking-[0.3em] uppercase mb-6">
              Koleksi Terbaru
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-light text-ivory">
              Segera Hadir
            </h2>
          </FadeInOnScroll>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <FadeInOnScroll>
          <div className="text-center mb-16">
            <p className="text-gold/60 text-sm tracking-[0.3em] uppercase mb-4">
              Koleksi Terbaru
            </p>
            <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-light text-ivory mb-3">
              Produk Pilihan
            </h2>
            <p className="text-ivory/50 text-sm">Dipilih khusus untuk Anda</p>
          </div>
        </FadeInOnScroll>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {products.slice(0, 8).map((product, i) => (
            <FadeInOnScroll key={product.id} delay={i * 0.08}>
              <ProductCard product={product} />
            </FadeInOnScroll>
          ))}
        </div>

        <FadeInOnScroll delay={0.3}>
          <div className="text-center mt-16">
            <Link
              href="/catalog"
              className="inline-block px-10 py-4 bg-gold text-navy text-sm font-medium tracking-[0.2em] uppercase hover:bg-gold-light transition-all duration-300"
            >
              Lihat Semua Produk
            </Link>
          </div>
        </FadeInOnScroll>
      </div>
    </section>
  );
}
