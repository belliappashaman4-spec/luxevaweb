"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useBodyScrollLock } from "@/lib/scroll-lock";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

export function openQuoteModal(preset?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("luxevacare:open-quote", { detail: { preset: preset || "" } })
    );
  }
}

export function BookConsultationModal({
  phone = "+91 89015 83221",
  whatsappNumber = "918901583221",
  address = "2, Thirupalya Main Rd, Neotown, Hebbagodi, Bengaluru, Karnataka 560100",
}: {
  phone?: string;
  whatsappNumber?: string;
  address?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"3d_design" | "experience_centre">("3d_design");
  const [name, setName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [email, setEmail] = useState("");
  const [propertyType, setPropertyType] = useState("3 BHK Turnkey Interiors");
  const [locality, setLocality] = useState("");
  const [possession, setPossession] = useState("Within 3 Months");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ preset?: string }>;
      if (custom.detail?.preset) {
        if (custom.detail.preset === "experience_centre") {
          setMode("experience_centre");
        } else {
          setPropertyType(custom.detail.preset);
          setMode("3d_design");
        }
      }
      setSubmitted(false);
      setError("");
      setOpen(true);
    };
    window.addEventListener("luxevacare:open-quote", handler as EventListener);
    return () => window.removeEventListener("luxevacare:open-quote", handler as EventListener);
  }, []);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Hello LuxevaCare, I would like to book a free 3D interior design consultation for ${propertyType}.`
  )}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2 || leadPhone.trim().length < 7) {
      setError("Please share your name and mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || `${leadPhone.replace(/[^0-9]/g, "")}@quote.luxevacare.com`,
          phone: leadPhone.trim(),
          project_type:
            mode === "experience_centre"
              ? `Experience Centre Visit — ${propertyType}`
              : propertyType,
          location: locality.trim() || "Bengaluru",
          estimated_budget: possession,
          message:
            mode === "experience_centre"
              ? `Requested visit to Neotown, Hebbagodi Experience Centre (${address}). Property: ${propertyType}. Possession: ${possession}.`
              : `Booked Free 3D Design Consultation. Property: ${propertyType}. Possession timeline: ${possession}.`,
          source: mode === "experience_centre" ? "experience_centre_modal" : "quick_quote_modal",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request. Please try again.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error. Please call us or connect via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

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
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Book Free 3D Interior Design Consultation"
            className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden border border-charcoal/15 bg-ivory shadow-2xl sm:max-h-[90dvh]"
          >
            {/* Mobile Sticky Header Bar (Always Visible) */}
            <div className="flex shrink-0 items-center justify-between border-b border-ivory/15 bg-obsidian px-5 py-3.5 text-ivory md:hidden">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-bronze-light">
                  LuxevaCare · Bengaluru &amp; Delhi NCR
                </p>
                <p className="font-editorial text-lg font-light leading-tight">
                  Book Free 3D Consultation
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-ivory/25 bg-ivory/10 text-ivory active:bg-bronze"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop Close Button */}
            <button
              type="button"
              aria-label="Close modal"
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 z-20 hidden h-8 w-8 items-center justify-center border border-charcoal/15 bg-ivory text-charcoal hover:border-bronze hover:text-bronze md:flex"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Scrollable Body (Background locked; touch-scroll contained inside modal) */}
            <div
              data-lenis-prevent
              className="grid flex-1 overflow-y-auto overscroll-contain touch-pan-y md:grid-cols-12"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* Left Brand Promise Column (Below form on mobile so form is immediately visible) */}
              <div className="order-2 flex flex-col justify-between bg-obsidian p-5 pb-8 text-ivory md:order-1 md:col-span-5 md:p-7">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-bronze-light">
                    LuxevaCare · Bengaluru &amp; Delhi NCR
                  </p>
                  <h3 className="font-editorial mt-2 text-2xl font-light leading-tight md:mt-3 md:text-3xl">
                    Meet a Senior Interior Architect.
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-xs text-ivory/80 md:mt-6 md:space-y-3">
                    {[
                      "Complimentary 3D design concepts & layout review",
                      "Transparent itemized quote with Price-Lock guarantee",
                      "45-day assured handover & flat 10-year warranty",
                      "Touch & experience materials at our Neotown studio",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze-light" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-ivory/15 pt-4 text-xs md:mt-8 md:pt-5">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-bronze-light">
                    Experience Centre
                  </p>
                  <p className="mt-1.5 leading-relaxed text-ivory/75">{address}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href={telHref}
                      className="inline-flex items-center gap-1.5 text-ivory hover:text-bronze-light"
                    >
                      <Phone className="h-3.5 w-3.5 text-bronze-light" />
                      {phone}
                    </a>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-bronze-light hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              {/* Right Interactive Booking Form (Shown FIRST on mobile) */}
              <div className="order-1 p-5 md:order-2 md:col-span-7 md:p-8">
                <div className="grid grid-cols-2 gap-2 border-b border-charcoal/12 pb-4 md:pr-6">
                <button
                  type="button"
                  onClick={() => setMode("3d_design")}
                  className={`flex items-center justify-center gap-2 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    mode === "3d_design"
                      ? "bg-brand-navy text-ivory"
                      : "border border-charcoal/15 text-charcoal hover:border-bronze"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Free 3D Quote
                </button>
                <button
                  type="button"
                  onClick={() => setMode("experience_centre")}
                  className={`flex items-center justify-center gap-2 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    mode === "experience_centre"
                      ? "bg-brand-navy text-ivory"
                      : "border border-charcoal/15 text-charcoal hover:border-bronze"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Visit Studio
                </button>
              </div>

              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-bronze" />
                  <h4 className="font-editorial mt-4 text-3xl font-light text-charcoal">
                    Consultation Confirmed
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Thank you, {name}. Our Bengaluru design advisor will call you shortly on{" "}
                    <strong className="text-charcoal">{leadPhone}</strong> to confirm your session.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-brand-navy px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-ivory hover:bg-bronze"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Chat on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="border border-charcoal/20 px-5 py-3 text-[11px] uppercase tracking-[0.18em] text-charcoal"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1 w-full border border-charcoal/18 bg-ivory-deep/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-brand-navy focus:outline-none"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="mt-1 w-full border border-charcoal/18 bg-ivory-deep/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-brand-navy focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="mt-1 w-full border border-charcoal/18 bg-ivory-deep/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-brand-navy focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                        Property / Requirement
                      </label>
                      <select
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="mt-1 w-full border border-charcoal/18 bg-ivory-deep/35 px-3 py-2.5 text-sm text-charcoal focus:border-brand-navy focus:outline-none"
                      >
                        <option>1 BHK Interiors (Starting ₹3.99 Lacs*)</option>
                        <option>2 BHK Interiors (Starting ₹6.99 Lacs*)</option>
                        <option>3 BHK Interiors (Starting ₹8.99 Lacs*)</option>
                        <option>4 BHK &amp; Villas (Starting ₹15.99 Lacs*)</option>
                        <option>Home Renovation (Custom Quotation)</option>
                        <option>Home Automation (Custom Quotation)</option>
                        <option>Modular Kitchen &amp; Wardrobes</option>
                        <option>Commercial / Office Interiors</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                        Possession Timeline
                      </label>
                      <select
                        value={possession}
                        onChange={(e) => setPossession(e.target.value)}
                        className="mt-1 w-full border border-charcoal/18 bg-ivory-deep/35 px-3 py-2.5 text-sm text-charcoal focus:border-brand-navy focus:outline-none"
                      >
                        <option>Immediate / Ready Home</option>
                        <option>Within 3 Months</option>
                        <option>3 – 6 Months</option>
                        <option>6+ Months</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-muted">
                      Property Locality / Project Name
                    </label>
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g. Hebbagodi, Whitefield, Gurugram, Noida, South Delhi..."
                      className="mt-1 w-full border border-charcoal/18 bg-ivory-deep/35 px-3.5 py-2.5 text-sm text-charcoal focus:border-brand-navy focus:outline-none"
                    />
                  </div>
                  {error && <p className="text-xs text-bronze">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2.5 bg-bronze px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-brand-navy disabled:opacity-60"
                  >
                    {submitting
                      ? "Booking..."
                      : mode === "experience_centre"
                      ? "Book Free Experience Centre Visit"
                      : "Book Free 3D Design Consultation"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-navy" />
                    100% Free Consultation · No Obligation · Direct Architect Connect
                  </p>
                </form>
              )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
