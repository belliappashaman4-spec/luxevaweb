"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { NavItem, SiteSettings } from "@/lib/types";
import { openQuoteModal } from "@/components/BookConsultationModal";
import { useBodyScrollLock } from "@/lib/scroll-lock";

export function SiteHeader({
  settings,
  navItems,
}: {
  settings: SiteSettings;
  navItems: NavItem[];
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isPortal =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/client-portal") ||
    pathname.startsWith("/mobile-preview");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useBodyScrollLock(menuOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (isPortal) return null;

  const transparent = isHome && !scrolled && !menuOpen;
  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 transition-all duration-500 ${
          menuOpen ? "z-[100]" : "z-50"
        } ${
          transparent
            ? "bg-transparent py-6 text-ivory"
            : "border-b border-charcoal/10 bg-ivory/95 py-4 text-charcoal backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-12">
          {/* Brand Emblem + Wordmark (Left) */}
          <Link href="/" className="group flex items-center gap-3.5">
            <div
              className={`relative h-9 w-9 overflow-hidden transition-all duration-300 ${
                transparent
                  ? "bg-ivory/95 p-1 shadow-sm"
                  : "bg-transparent p-0.5"
              }`}
            >
              <Image
                src={settings.logo_url || "/images/luxevacare-logo.png"}
                alt={`${settings.brand_name} logo`}
                fill
                sizes="36px"
                className="object-contain p-0.5"
                priority
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-editorial text-[1.35rem] font-medium tracking-[0.06em] uppercase">
                {settings.brand_name}
              </span>
              <span
                className={`mt-0.5 text-[9px] uppercase tracking-[0.28em] transition-colors ${
                  transparent ? "text-ivory/75" : "text-muted"
                }`}
              >
                Interior Architecture
              </span>
            </div>
          </Link>

          {/* Desktop Navigation (Right) */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-9 lg:flex">
            {navItems.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative text-[12px] font-medium uppercase tracking-[0.18em] transition-colors duration-300 ${
                    transparent
                      ? active
                        ? "text-ivory"
                        : "text-ivory/80 hover:text-ivory"
                      : active
                      ? "text-bronze"
                      : "text-charcoal/80 hover:text-charcoal"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className={`absolute -bottom-1.5 left-0 h-[1px] w-full ${
                        transparent ? "bg-ivory" : "bg-bronze"
                      }`}
                    />
                  )}
                </Link>
              );
            })}

            <div className="ml-2 flex items-center gap-4 border-l border-current/15 pl-6">
              <a
                href={telHref}
                title={`Call ${settings.brand_name} (${settings.phone})`}
                aria-label={`Call ${settings.brand_name}`}
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  transparent ? "text-ivory/85 hover:text-ivory" : "text-charcoal/85 hover:text-bronze"
                }`}
              >
                <Phone
                  className={`h-3.5 w-3.5 ${transparent ? "text-bronze-light" : "text-bronze"}`}
                />
                <span>Call</span>
              </a>
              <Link
                href="/client-portal"
                className={`text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  transparent ? "text-ivory/75 hover:text-ivory" : "text-muted hover:text-charcoal"
                }`}
              >
                Client Portal
              </Link>
              <button
                type="button"
                onClick={() => openQuoteModal("Header Free Quote")}
                className={`border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-all duration-300 ${
                  transparent
                    ? "border-ivory/50 text-ivory hover:bg-ivory hover:text-charcoal"
                    : "border-brand-navy bg-brand-navy text-ivory hover:bg-bronze hover:border-bronze"
                }`}
              >
                Free Quote
              </button>
            </div>
          </nav>

          {/* Mobile Quick Call + Drawer Trigger */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <a
              href={telHref}
              aria-label={`Call ${settings.brand_name}`}
              className="flex h-10 w-10 items-center justify-center"
            >
              <Phone className={`h-4 w-4 ${transparent ? "text-bronze-light" : "text-bronze"}`} />
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
            data-lenis-prevent
            style={{ WebkitOverflowScrolling: "touch" }}
            className="fixed inset-0 z-[95] flex h-[100dvh] flex-col justify-between overflow-y-auto overscroll-contain touch-pan-y bg-obsidian px-8 pb-12 pt-28 text-ivory lg:hidden"
          >
            <nav className="flex flex-col gap-6">
              {navItems.map((item, i) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-baseline justify-between border-b border-ivory/10 pb-4"
                >
                  <span className="font-editorial text-3xl font-light tracking-wide">
                    {item.label}
                  </span>
                  <span className="text-[11px] tracking-[0.2em] text-bronze-light">
                    0{i + 1}
                  </span>
                </Link>
              ))}
            </nav>

            <div className="space-y-4">
              <a
                href={telHref}
                className="flex w-full items-center justify-center gap-2.5 border border-bronze/60 bg-bronze/15 px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
              >
                <Phone className="h-4 w-4 text-bronze-light" />
                Call Studio · {settings.phone}
              </a>
              <div className="flex flex-wrap gap-6 text-xs uppercase tracking-[0.18em] text-ivory/70">
                <Link href="/client-portal" className="hover:text-ivory">
                  Client Portal
                </Link>
                <Link href="/admin" className="hover:text-ivory">
                  Studio Admin
                </Link>
              </div>
              <p className="text-xs text-ivory/50">
                {settings.phone} · {settings.email}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
