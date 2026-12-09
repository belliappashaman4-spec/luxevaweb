"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const PROJECT_TYPES = [
  "Complete Home Interiors",
  "Residential Interior Design",
  "Living Room Interiors",
  "Bedroom Interiors",
  "Modular Kitchen Design",
  "Wardrobe Design",
  "Commercial Interiors",
  "Office Interiors",
  "Interior Renovation",
  "Custom Furniture and Styling",
];

const BUDGET_RANGES = [
  "₹15L – ₹25L",
  "₹25L – ₹45L",
  "₹45L – ₹75L",
  "₹75L – ₹1.2Cr",
  "₹1.2Cr+",
  "To be discussed during consultation",
];

export function ContactFormClient({ initialService = "" }: { initialService?: string }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    project_type: PROJECT_TYPES.includes(initialService)
      ? initialService
      : "Complete Home Interiors",
    location: "",
    estimated_budget: "To be discussed during consultation",
    message: "",
    website_url: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please verify all fields and try again.");
        setSubmitting(false);
        return;
      }
      setSubmittedId(data.id);
      setForm({
        name: "",
        email: "",
        phone: "",
        project_type: "Complete Home Interiors",
        location: "",
        estimated_budget: "To be discussed during consultation",
        message: "",
        website_url: "",
      });
    } catch {
      setError("Network error while sending enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedId) {
    return (
      <div className="border border-bronze/35 bg-white p-10 md:p-14">
        <CheckCircle2 className="h-8 w-8 text-bronze" />
        <p className="eyebrow mt-5">Enquiry Received</p>
        <h2 className="font-editorial mt-2 text-3xl font-light">
          Thank you for writing to LuxevaCare.
        </h2>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
          Your consultation request has been logged with our Bengaluru architectural desk. A senior
          client advisor will reach out within one business day to schedule your discussion.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId("")}
          className="mt-8 border border-charcoal/25 px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-charcoal hover:border-bronze hover:text-bronze"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 border border-charcoal/12 bg-white p-8 md:p-12"
    >
      <div>
        <p className="eyebrow">Private Consultation Request</p>
        <h2 className="font-editorial mt-2 text-3xl font-light">Tell us about your space</h2>
      </div>

      {error && (
        <div className="border border-red-800/25 bg-red-50 px-4 py-3 text-xs text-red-900">
          {error}
        </div>
      )}

      {/* Hidden honeypot field for spam bots */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={form.website_url}
        onChange={(e) => setForm({ ...form, website_url: e.target.value })}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
            Full Name *
          </label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-bronze"
          />
        </div>
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
            Email Address *
          </label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@domain.com"
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-bronze"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
            Phone Number *
          </label>
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98000 00000"
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-bronze"
          />
        </div>
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
            Project Location *
          </label>
          <input
            required
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="e.g., Indiranagar, Bengaluru"
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-charcoal outline-none transition-colors focus:border-bronze"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
            Project Type *
          </label>
          <select
            value={form.project_type}
            onChange={(e) => setForm({ ...form, project_type: e.target.value })}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-charcoal outline-none focus:border-bronze"
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
            Estimated Budget
          </label>
          <select
            value={form.estimated_budget}
            onChange={(e) => setForm({ ...form, estimated_budget: e.target.value })}
            className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm text-charcoal outline-none focus:border-bronze"
          >
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
          Project Brief & Requirements
        </label>
        <textarea
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Share property size, handover stage, aesthetic preferences, or questions..."
          className="w-full border border-charcoal/15 bg-ivory/40 p-4 text-sm text-charcoal outline-none transition-colors focus:border-bronze"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-3 bg-charcoal px-8 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-bronze disabled:opacity-50 sm:w-auto"
      >
        {submitting ? "Submitting Enquiry..." : "Request Private Consultation"}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
