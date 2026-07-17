"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/alerts", label: "Alerts" },
    { href: "/setup", label: "Setup" },
  ];

  return (
    <header className="bg-surface-container/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
      <nav className="flex justify-between items-center w-full px-4 md:px-10 max-w-7xl mx-auto h-20">
        <div className="flex items-center gap-8">
          <Link href="/" className="headline-font text-2xl font-bold text-primary">
            CivicVillage
          </Link>
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-base pb-1 transition-colors ${
                  pathname === link.href
                    ? "text-primary border-b-2 border-primary font-bold"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="hidden sm:flex text-sm text-on-surface-variant hover:text-primary transition-colors px-4 py-2">
            English
          </button>
          <Link
            href="/report"
            className="bg-primary text-on-primary px-6 py-2.5 rounded-lg text-sm font-semibold hover:brightness-110 active:scale-95 transition-all shadow-sm"
          >
            Report Issue
          </Link>
        </div>
      </nav>
    </header>
  );
}
