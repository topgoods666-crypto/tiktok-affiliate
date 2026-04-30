"use client";

import { useState, useRef } from "react";
import { Product } from "@/types/product";

export default function UploadPage() {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{
    message: string;
    products: Product[];
  } | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError("");
    setResult(null);
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        setResult({ message: data.message, products: data.products });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-100 mb-2">Upload Excel</h1>
      <p className="text-sm text-gray-500 mb-8">
        Upload a .xlsx file with columns: Name, Category, Description, Price, Material, Sizes, Colors, Featured, Image Prompt
      </p>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-16 text-center cursor-pointer transition-colors ${
          dragging
            ? "border-gold bg-gold/5"
            : "border-white/20 hover:border-gold/40"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={onFileChange}
          className="hidden"
        />
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            <p className="text-gray-400">Processing Excel file...</p>
          </div>
        ) : (
          <div>
            <p className="text-gray-300 text-lg mb-2">
              Drag & drop your Excel file here
            </p>
            <p className="text-gray-500 text-sm">or click to browse</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {result && (
        <div className="mt-6">
          <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg mb-6">
            <p className="text-green-400 text-sm">{result.message}</p>
          </div>

          <h2 className="text-lg font-medium text-gray-300 mb-4">Imported Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Name</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Category</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Price</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">Featured</th>
                </tr>
              </thead>
              <tbody>
                {result.products.map((p) => (
                  <tr key={p.id} className="border-b border-white/5">
                    <td className="py-3 px-4 text-gray-200">{p.name}</td>
                    <td className="py-3 px-4 text-gray-400">{p.category}</td>
                    <td className="py-3 px-4 text-gray-400">{p.priceFormatted}</td>
                    <td className="py-3 px-4">
                      <span className={p.featured ? "text-green-400" : "text-gray-600"}>
                        {p.featured ? "Yes" : "No"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
