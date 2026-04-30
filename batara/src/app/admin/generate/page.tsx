"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/product";

interface GenerationResult {
  productId: string;
  status: "success" | "failed";
  url?: string;
  error?: string;
}

export default function GeneratePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function fetchProducts() {
    setLoading(true);
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        const all = Array.isArray(data) ? data : [];
        setProducts(all);
        const needImage = all.filter((p: Product) => !p.imageGenerated || p.images.length === 0);
        setSelected(new Set(needImage.map((p: Product) => p.id)));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => { fetchProducts(); }, []);

  const needsImage = products.filter((p) => !p.imageGenerated || p.images.length === 0);

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(needsImage.map((p) => p.id)));
  }

  async function handleGenerate() {
    if (selected.size === 0) return;
    setGenerating(true);
    setResults([]);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: Array.from(selected) }),
      });
      const data = await res.json();
      setResults(data.results || []);
      fetchProducts();
    } catch {
      setResults([{ productId: "", status: "failed", error: "Network error" }]);
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-100 mb-2">Generate Images</h1>
      <p className="text-sm text-gray-500 mb-8">
        {needsImage.length} product{needsImage.length !== 1 ? "s" : ""} missing images
      </p>

      {needsImage.length === 0 ? (
        <div className="text-center py-20 bg-white/5 rounded-lg border border-white/10">
          <p className="text-green-400 text-lg mb-2">All products have images</p>
          <p className="text-gray-500 text-sm">Upload new products to generate more images.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={selectAll}
              className="text-xs text-gray-400 hover:text-gray-200 transition-colors"
            >
              Select all ({needsImage.length})
            </button>
            <button
              onClick={() => setSelected(new Set())}
              className="text-xs text-gray-400 hover:text-gray-200 transition-colors"
            >
              Clear selection
            </button>
            <button
              onClick={handleGenerate}
              disabled={generating || selected.size === 0}
              className="ml-auto px-5 py-2 bg-gold text-navy text-sm font-medium rounded hover:bg-gold-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating
                ? `Generating (${selected.size})...`
                : `Generate ${selected.size} Image${selected.size !== 1 ? "s" : ""}`}
            </button>
          </div>

          <div className="space-y-2">
            {needsImage.map((p) => {
              const result = results.find((r) => r.productId === p.id);
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                    selected.has(p.id)
                      ? "border-gold/30 bg-gold/5"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(p.id)}
                    onChange={() => toggleSelect(p.id)}
                    className="accent-[#c9a84c] w-4 h-4"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-200 text-sm truncate">{p.name}</p>
                    <p className="text-gray-500 text-xs">{p.category}</p>
                  </div>
                  {result && (
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        result.status === "success"
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {result.status === "success" ? "Done" : result.error || "Failed"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {results.length > 0 && (
        <div className="mt-8 p-4 bg-white/5 border border-white/10 rounded-lg">
          <p className="text-gray-300 text-sm">
            Results: {results.filter((r) => r.status === "success").length} succeeded,{" "}
            {results.filter((r) => r.status === "failed").length} failed
          </p>
        </div>
      )}
    </div>
  );
}
