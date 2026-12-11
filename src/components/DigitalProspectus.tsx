"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useBodyScrollLock } from "@/lib/scroll-lock";
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

const PROSPECTUS_PDF = "/downloads/LuxevaCare-Digital-Prospectus.pdf";
const PROSPECTUS_FILENAME = "LuxevaCare-Digital-Prospectus.pdf";

export function openProspectusModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("luxevacare:open-prospectus"));
  }
}

function triggerBrowserDownload(url: string, fileName: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function ProspectusLeadForm({
  dark = false,
  whatsappNumber = "918901583221",
  onSuccess,
}: {
  dark?: boolean;
  whatsappNumber?: string;
  onSuccess?: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<"Bengaluru" | "Delhi NCR">("Bengaluru");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloadReady, setDownloadReady] = useState<{
    url: string;
    fileName: string;
  } | null>(null);

  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Hello LuxevaCare, I just downloaded your Digital Prospectus (${city}) and would love to discuss my home interiors.`
  )}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (phone.replace(/[^0-9]/g, "").length < 7) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/prospectus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city,
          website_url: websiteUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please verify your details and try again.");
        setLoading(false);
        return;
      }

      const url = data.downloadUrl || PROSPECTUS_PDF;
      const fileName = data.fileName || PROSPECTUS_FILENAME;
      setDownloadReady({ url, fileName });
      triggerBrowserDownload(url, fileName);
      onSuccess?.();
    } catch {
      setError("Network issue. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (downloadReady) {
    return (
      <div
        className={`border p-6 ${
          dark
            ? "border-ivory/20 bg-ivory/8 text-ivory"
            : "border-brand-navy/25 bg-ivory-deep/65 text-charcoal"
        }`}
      >
        <CheckCircle2 className={`h-7 w-7 ${dark ? "text-bronze-light" : "text-bronze"}`} />
        <h3 className="font-editorial mt-3 text-2xl font-light">
          Your Digital Prospectus Is Downloading
        </h3>
        <p className={`mt-2 text-xs leading-relaxed ${dark ? "text-ivory/75" : "text-muted"}`}>
          Thank you, <strong>{name}</strong>. Your 17-page LuxevaCare Digital Prospectus &amp;
          Portfolio Lookbook (PDF) has started downloading automatically.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={downloadReady.url}
            download={downloadReady.fileName}
            className="inline-flex items-center gap-2 bg-bronze px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory transition-colors hover:bg-bronze-dark"
          >
            <Download className="h-3.5 w-3.5" />
            Download PDF Again
          </a>
          <a
            href={downloadReady.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 border px-4 py-3 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
              dark
                ? "border-ivory/30 text-ivory hover:border-ivory"
                : "border-charcoal/25 text-charcoal hover:border-brand-navy"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Open in Browser
          </a>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-brand-navy px-4 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory hover:opacity-90"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp Studio
          </a>
        </div>
      </div>
    );
  }

  const inputClass = dark
    ? "w-full border border-ivory/22 bg-ivory/8 py-3 pl-10 pr-3.5 text-sm text-ivory placeholder:text-ivory/45 focus:border-bronze-light focus:outline-none"
    : "w-full border border-charcoal/20 bg-ivory py-3 pl-10 pr-3.5 text-sm text-charcoal placeholder:text-muted/65 focus:border-brand-navy focus:outline-none";

  const labelClass = dark
    ? "block text-[10px] font-medium uppercase tracking-[0.2em] text-ivory/70"
    : "block text-[10px] font-medium uppercase tracking-[0.2em] text-muted";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={websiteUrl}
        onChange={(e) => setWebsiteUrl(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {/* Region quick toggle */}
      <div className="flex items-center justify-between gap-2">
        <span className={labelClass}>Service Region</span>
        <div className="inline-flex border border-current/20">
          {(["Bengaluru", "Delhi NCR"] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setCity(region)}
              className={`px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                city === region
                  ? "bg-bronze text-ivory"
                  : dark
                  ? "bg-transparent text-ivory/70 hover:text-ivory"
                  : "bg-ivory text-charcoal hover:text-bronze"
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className={labelClass}>Full Name *</label>
        <div className="relative mt-1.5">
          <User
            className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
              dark ? "text-bronze-light" : "text-muted"
            }`}
          />
          <input
            type="text"
            required
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Email ID *</label>
          <div className="relative mt-1.5">
            <Mail
              className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                dark ? "text-bronze-light" : "text-muted"
              }`}
            />
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Phone Number *</label>
          <div className="relative mt-1.5">
            <Phone
              className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                dark ? "text-bronze-light" : "text-muted"
              }`}
            />
            <input
              type="tel"
              required
              placeholder="+91 98XXX XXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {error && (
        <p className={`text-xs ${dark ? "text-bronze-light" : "text-bronze"}`}>{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2.5 bg-bronze px-6 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-bronze-dark disabled:opacity-60"
      >
        <Download className="h-4 w-4" />
        {loading ? "Unlocking Prospectus..." : "Download Digital Prospectus (PDF)"}
      </button>

      <p
        className={`flex items-center justify-center gap-1.5 text-[10px] ${
          dark ? "text-ivory/60" : "text-muted"
        }`}
      >
        <ShieldCheck className="h-3.5 w-3.5 text-bronze-light" />
        Instant 17-Page PDF · Kitchens, Wardrobes, Bedrooms, Pooja Units, Living &amp; More
      </p>
    </form>
  );
}

/* ============================================================================
   INLINE EDITORIAL DIGITAL PROSPECTUS SECTION (Homepage & Services)
============================================================================ */
export function DigitalProspectusSection({
  whatsappNumber = "918901583221",
}: {
  whatsappNumber?: string;
}) {
  return (
    <section
      id="digital-prospectus"
      className="scroll-mt-28 border-y border-charcoal/10 bg-obsidian py-24 text-ivory md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left 3D-Styled Prospectus Cover Preview */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="relative w-full max-w-[340px]">
              <div className="absolute -inset-3 border border-bronze-light/25 bg-brand-navy/25" />
              <div className="relative overflow-hidden border border-ivory/20 bg-ivory shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
                <div className="relative aspect-[720/1018] w-full">
                  <Image
                    src="/images/prospectus-cover.jpg"
                    alt="LuxevaCare Official Digital Prospectus Cover"
                    fill
                    quality={95}
                    sizes="(max-width: 768px) 80vw, 340px"
                    className="object-cover"
                  />
                </div>
              </div>
              <span className="absolute -bottom-3 -right-3 bg-bronze px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory shadow-md">
                Official PDF · 17 Pages
              </span>
            </div>
          </div>

          {/* Right Gated Download Form */}
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-bronze-light">
              <BookOpen className="h-3.5 w-3.5" />
              Complimentary Digital Prospectus
            </p>
            <h2 className="font-editorial mt-3 text-[clamp(2.1rem,3.8vw,3.4rem)] font-light leading-[1.08] text-ivory">
              Download the LuxevaCare Official Digital Prospectus.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/75">
              Explore 17 curated pages covering our company philosophy, Founder Anuj Yadav&apos;s
              vision, and 9 bespoke interior collections — Modular Kitchens, Wardrobes, Master
              Bedrooms, Temple Units, Wallpapers, TV Units, Feature Walls, Crockery Units, and
              Turnkey Living across Bengaluru &amp; Delhi NCR.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-ivory/80 sm:grid-cols-3">
              {[
                "17-Page Curated Portfolio",
                "9 Interior Design Categories",
                "Bengaluru & Delhi NCR Execution",
              ].map((badge) => (
                <div
                  key={badge}
                  className="flex items-center gap-2 border border-ivory/15 bg-ivory/5 px-3 py-2"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-bronze-light" />
                  <span>{badge}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 border border-ivory/15 bg-charcoal/55 p-6 md:p-8">
              <ProspectusLeadForm dark whatsappNumber={whatsappNumber} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   GLOBAL TRIGGERABLE DIGITAL PROSPECTUS MODAL
============================================================================ */
export function DigitalProspectusModal({
  whatsappNumber = "918901583221",
}: {
  whatsappNumber?: string;
}) {
  const [open, setOpen] = useState(false);

  useBodyScrollLock(open);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("luxevacare:open-prospectus", handler);
    return () => window.removeEventListener("luxevacare:open-prospectus", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[130] flex items-end justify-center overflow-hidden overscroll-none bg-obsidian/80 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Download Digital Prospectus"
            className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden border border-charcoal/15 bg-ivory shadow-2xl sm:max-h-[90dvh]"
          >
            {/* Mobile Sticky Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-ivory/15 bg-obsidian px-5 py-3.5 text-ivory md:hidden">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-bronze-light">
                  Official PDF · 17 Pages
                </p>
                <p className="font-editorial text-lg font-light leading-tight">
                  Download Digital Prospectus
                </p>
              </div>
              <button
                type="button"
                aria-label="Close prospectus modal"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-ivory/25 bg-ivory/10 text-ivory active:bg-bronze"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop Close Button */}
            <button
              type="button"
              aria-label="Close prospectus modal"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 z-20 hidden h-8 w-8 items-center justify-center border border-charcoal/15 bg-ivory text-charcoal hover:border-bronze hover:text-bronze md:flex"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Scrollable Modal Body */}
            <div
              data-lenis-prevent
              className="grid flex-1 overflow-y-auto overscroll-contain touch-pan-y md:grid-cols-12"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* Left Cover Preview */}
              <div className="hidden flex-col justify-between bg-obsidian p-7 text-ivory md:col-span-5 md:flex">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-bronze-light">
                    Official Digital Prospectus · 17 Pages
                  </p>
                  <div className="relative mt-4 aspect-[720/1018] w-full overflow-hidden border border-ivory/20 shadow-lg">
                    <Image
                      src="/images/prospectus-cover.jpg"
                      alt="LuxevaCare Official Digital Prospectus Cover"
                      fill
                      sizes="280px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-ivory/70">
                  Includes 9 bespoke interior collections (Kitchens, Wardrobes, Bedrooms, Pooja Units,
                  Wallpapers, TV &amp; Crockery Units) and Founder profile.
                </p>
              </div>

              {/* Right Lead Form */}
              <div className="p-5 pb-8 md:col-span-7 md:p-8">
                <p className="eyebrow hidden items-center gap-1.5 md:inline-flex">
                  <Download className="h-3.5 w-3.5" />
                  Instant PDF Download
                </p>
                <h3 className="font-editorial hidden pr-6 text-3xl font-light text-charcoal md:mt-2 md:block">
                  Download Digital Prospectus
                </h3>
                <p className="text-xs leading-relaxed text-muted md:mt-2">
                  Enter your name, email ID, and phone number below to unlock instant access to our
                  17-page LuxevaCare Digital Prospectus PDF.
                </p>

                <div className="mt-5 md:mt-6">
                  <ProspectusLeadForm whatsappNumber={whatsappNumber} />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   REUSABLE TRIGGER BUTTON (For Server Pages like /founder, /services, Footer)
============================================================================ */
export function ProspectusTriggerButton({
  label = "Download Digital Prospectus",
  variant = "primary",
  className = "",
}: {
  label?: string;
  variant?: "primary" | "outline" | "link";
  className?: string;
}) {
  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={() => openProspectusModal()}
        className={`inline-flex items-center gap-1.5 text-left transition-colors hover:text-ivory ${className}`}
      >
        <Download className="h-3.5 w-3.5 text-bronze-light" />
        {label}
      </button>
    );
  }
  const style =
    variant === "outline"
      ? "border border-charcoal/25 text-charcoal hover:border-bronze hover:text-bronze"
      : "bg-bronze text-ivory hover:bg-brand-navy";

  return (
    <button
      type="button"
      onClick={() => openProspectusModal()}
      className={`inline-flex items-center gap-2.5 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors ${style} ${className}`}
    >
      <Download className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
