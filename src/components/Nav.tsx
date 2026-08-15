"use client";

import { useState, useEffect } from "react";

const LINKS = [
  { href: "/#works", label: "Works" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function Nav({ logo = "YuukiOgawa" }: { logo?: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#050505]/90 backdrop-blur-md border-b border-white/5"
          : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-20 h-16 flex items-center justify-between">
        <a
          href="/"
          className="text-sm font-bold tracking-[0.2em] text-white hover:text-purple-400 transition-colors"
        >
          {logo}
        </a>
        <div className="flex items-center gap-8">
          {LINKS.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="text-sm text-[#888] hover:text-white transition-colors duration-200"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
