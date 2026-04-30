"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images.find((img) => img.isPrimary) ?? product.images[0];
  const imageUrl = primaryImage?.url || "/images/products/placeholder.svg";

  return (
    <Link href={`/product/${product.slug}`}>
      <motion.div
        whileHover={{ y: -4 }}
        transition={{ duration: 0.3 }}
        className="group cursor-pointer"
      >
        <div className="relative overflow-hidden rounded-sm bg-navy-light aspect-[3/4]">
          <motion.img
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            src={imageUrl}
            alt={primaryImage?.alt || product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>

        <div className="mt-4 space-y-1">
          <p className="text-ivory/40 text-xs tracking-[0.2em] uppercase">
            {product.category}
          </p>
          <h3 className="font-[family-name:var(--font-heading)] text-lg text-ivory group-hover:text-gold transition-colors duration-300">
            {product.name}
          </h3>
          <p className="text-gold/80 text-sm">{product.priceFormatted}</p>
        </div>
      </motion.div>
    </Link>
  );
}
