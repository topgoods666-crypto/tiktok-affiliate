"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import AnimatedText from "@/components/animations/AnimatedText";
import Link from "next/link";

export default function HeroSection() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 150]);
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <motion.div
        style={{ y }}
        className="absolute inset-0 bg-gradient-to-b from-navy-light/50 via-navy/80 to-navy"
      />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--color-gold)_0%,_transparent_70%)] opacity-5" />

      <motion.div
        style={{ opacity }}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto"
      >
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-gold/80 text-sm md:text-base tracking-[0.3em] uppercase mb-6"
        >
          Premium Indonesian Menswear
        </motion.p>

        <AnimatedText
          text="Crafted for the Modern Nobleman"
          tag="h1"
          delay={0.5}
          className="font-[family-name:var(--font-heading)] text-4xl md:text-6xl lg:text-7xl font-light text-ivory leading-tight"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="mt-8 text-ivory/60 text-base md:text-lg max-w-2xl mx-auto leading-relaxed"
        >
          Koleksi eksklusif streetwear premium dengan desain minimalis dan kualitas terbaik.
          Gratis ongkir Jabodetabek.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            href="/catalog"
            className="inline-block px-8 py-4 bg-gold text-navy text-sm font-medium tracking-[0.2em] uppercase hover:bg-gold-light transition-all duration-300"
          >
            Lihat Koleksi
          </Link>
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-8 py-4 border border-gold/60 text-gold text-sm tracking-[0.2em] uppercase hover:bg-gold hover:text-navy transition-all duration-300"
          >
            Chat WhatsApp
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <div className="w-5 h-8 border border-ivory/30 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-ivory/50 rounded-full" />
        </div>
      </motion.div>
    </section>
  );
}
