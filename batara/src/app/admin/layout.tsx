"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/upload", label: "Upload Excel" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/generate", label: "Generate Images" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-200">
      <div className="flex">
        <aside className="hidden md:flex w-64 min-h-screen flex-col border-r border-white/10 bg-[#0a0e14] p-6">
          <Link
            href="/admin"
            className="font-[family-name:var(--font-heading)] text-xl font-semibold tracking-[0.15em] text-gold mb-8 block"
          >
            BATARA Admin
          </Link>

          <nav className="flex flex-col gap-1">
            {adminLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2.5 rounded text-sm transition-colors ${
                  pathname === link.href
                    ? "bg-gold/10 text-gold"
                    : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-white/10">
            <Link
              href="/"
              className="text-xs text-gray-500 hover:text-gold transition-colors"
            >
              &larr; Back to Website
            </Link>
          </div>
        </aside>

        <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-[#0a0e14] border-b border-white/10 px-4 py-3">
          <div className="flex items-center justify-between">
            <Link
              href="/admin"
              className="font-[family-name:var(--font-heading)] text-lg font-semibold tracking-[0.15em] text-gold"
            >
              BATARA Admin
            </Link>
          </div>
          <nav className="flex gap-2 mt-3 overflow-x-auto pb-2">
            {adminLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded text-xs whitespace-nowrap transition-colors ${
                  pathname === link.href
                    ? "bg-gold/10 text-gold"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <main className="flex-1 p-6 md:p-10 mt-24 md:mt-0">{children}</main>
      </div>
    </div>
  );
}
