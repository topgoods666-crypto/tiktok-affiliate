"use client";

import { useEffect, useState } from "react";
import { Product } from "@/types/product";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  function fetchProducts() {
    setLoading(true);
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => { fetchProducts(); }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products?id=${id}`, { method: "DELETE" });
    fetchProducts();
  }

  async function toggleFeatured(product: Product) {
    await fetch("/api/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: product.id, featured: !product.featured }),
    });
    fetchProducts();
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
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-gray-100">
          Products ({products.length})
        </h1>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">No products yet. Upload an Excel file to get started.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Image</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Name</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Category</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Price</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Featured</th>
                <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const thumb = p.images[0]?.url || "/images/products/placeholder.svg";
                return (
                  <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 px-4">
                      <img
                        src={thumb}
                        alt={p.name}
                        className="w-10 h-12 object-cover rounded"
                      />
                    </td>
                    <td className="py-3 px-4 text-gray-200">{p.name}</td>
                    <td className="py-3 px-4 text-gray-400">{p.category}</td>
                    <td className="py-3 px-4 text-gray-400">{p.priceFormatted}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block w-2 h-2 rounded-full mr-2 ${
                          p.imageGenerated ? "bg-green-400" : "bg-amber-400"
                        }`}
                      />
                      <span className="text-gray-400 text-xs">
                        {p.imageGenerated ? "Has image" : "No image"}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleFeatured(p)}
                        className={`text-xs px-2 py-1 rounded transition-colors ${
                          p.featured
                            ? "bg-purple-500/20 text-purple-400"
                            : "bg-white/5 text-gray-500 hover:text-gray-300"
                        }`}
                      >
                        {p.featured ? "Featured" : "Not featured"}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-xs text-red-400/60 hover:text-red-400 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
