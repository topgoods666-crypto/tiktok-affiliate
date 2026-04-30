"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Product } from "@/types/product";
import FadeInOnScroll from "@/components/animations/FadeInOnScroll";

interface ProductDetailProps {
  product: Product;
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const images = product.images.length > 0
    ? product.images
    : [{ url: "/images/products/placeholder.svg", alt: product.name, isPrimary: true, generatedByAI: false }];

  const whatsappNumber = "6281234567890"; // Replace with actual number
  const message = `Halo, saya tertarik dengan ${product.name} (${product.priceFormatted})${selectedSize ? ` - Size ${selectedSize}` : ""}`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div>
      <FadeInOnScroll>
        <nav className="mb-6 text-sm text-ivory/40">
          <a href="/" className="hover:text-gold transition-colors">Home</a>
          <span className="mx-2">/</span>
          <a href="/catalog" className="hover:text-gold transition-colors">Catalog</a>
          <span className="mx-2">/</span>
          <span className="text-ivory/60">{product.name}</span>
        </nav>
      </FadeInOnScroll>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <FadeInOnScroll direction="left">
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded bg-navy-light aspect-[3/4]">
              <motion.img
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                src={images[selectedImage].url}
                alt={images[selectedImage].alt}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-20 overflow-hidden rounded border-2 transition-colors ${
                      selectedImage === i ? "border-gold" : "border-transparent"
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </FadeInOnScroll>

        <FadeInOnScroll direction="right" delay={0.2}>
          <div className="lg:sticky lg:top-24">
            <p className="text-gold/60 text-xs tracking-[0.3em] uppercase mb-2">
              {product.category}
            </p>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl md:text-4xl font-light text-ivory mb-4">
              {product.name}
            </h1>
            <p className="text-gold text-3xl font-[family-name:var(--font-heading)] mb-6">
              {product.priceFormatted}
            </p>

            <p className="text-ivory/70 leading-relaxed mb-6">{product.description}</p>

            {product.material && (
              <div className="mb-4 pb-4 border-b border-white/10">
                <p className="text-ivory/40 text-xs tracking-[0.2em] uppercase mb-1">Material</p>
                <p className="text-ivory/80">{product.material}</p>
              </div>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-6">
                <p className="text-ivory/40 text-xs tracking-[0.2em] uppercase mb-3">Pilih Size</p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-5 py-2.5 border text-sm transition-all ${
                        selectedSize === size
                          ? "border-gold bg-gold text-navy"
                          : "border-ivory/20 text-ivory/70 hover:border-gold hover:text-gold"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-4 bg-gold text-navy text-center text-sm font-medium tracking-[0.2em] uppercase hover:bg-gold-light transition-colors mb-3"
            >
              Beli via WhatsApp
            </a>

            <p className="text-center text-ivory/40 text-xs">
              ✓ Gratis Ongkir Jabodetabek • ✓ COD Tersedia • ✓ Garansi 100% Original
            </p>
          </div>
        </FadeInOnScroll>
      </div>
    </div>
  );
}
