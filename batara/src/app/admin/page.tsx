"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Product } from "@/types/product";

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const total = products.length;
  const withImages = products.filter((p) => p.imageGenerated).length;
  const withoutImages = total - withImages;
  const featured = products.filter((p) => p.featured).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-100 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {[
          { label: "Total Products", value: total, color: "text-blue-400" },
          { label: "With Images", value: withImages, color: "text-green-400" },
          { label: "Missing Images", value: withoutImages, color: "text-amber-400" },
          { label: "Featured", value: featured, color: "text-purple-400" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white/5 border border-white/10 rounded-lg p-5"
          >
            <p className="text-xs text-gray-500 uppercase tracking-wider">{stat.label}</p>
            <p className={`text-3xl font-semibold mt-2 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-medium text-gray-300 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/admin/upload"
          className="bg-gold/10 border border-gold/20 rounded-lg p-5 hover:bg-gold/20 transition-colors"
        >
          <p className="text-gold font-medium">Upload Excel</p>
          <p className="text-xs text-gray-500 mt-1">Import products from spreadsheet</p>
        </Link>
        <Link
          href="/admin/generate"
          className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-5 hover:bg-blue-500/20 transition-colors"
        >
          <p className="text-blue-400 font-medium">Generate Images</p>
          <p className="text-xs text-gray-500 mt-1">{withoutImages} products need images</p>
        </Link>
        <button
          onClick={async () => {
            const res = await fetch("/api/deploy", { method: "POST" });
            const data = await res.json();
            alert(data.message || data.error);
          }}
          className="bg-green-500/10 border border-green-500/20 rounded-lg p-5 hover:bg-green-500/20 transition-colors text-left"
        >
          <p className="text-green-400 font-medium">Deploy Website</p>
          <p className="text-xs text-gray-500 mt-1">Trigger Vercel rebuild</p>
        </button>
      </div>
    </div>
  );
}
