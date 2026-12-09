"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function PrivacyDeletionForm() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/privacy/delete-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit request.");
      } else {
        setMessage(data.message);
        setEmail("");
        setPhone("");
        setReason("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5 border border-charcoal/12 bg-white p-8">
      <h2 className="font-editorial text-2xl font-light">Request Deletion of Personal Information</h2>
      <p className="text-xs leading-relaxed text-muted">
        Provide the email address or phone number used in your enquiry or AI Concierge chat session.
        Our studio will permanently erase matching records in accordance with applicable privacy
        standards.
      </p>

      {error && <p className="bg-red-50 px-3 py-2 text-xs text-red-900">{error}</p>}
      {message && (
        <div className="flex items-center gap-2 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="w-full border border-charcoal/15 px-3.5 py-2.5 text-sm outline-none focus:border-bronze"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted">
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98000 00000"
            className="w-full border border-charcoal/15 px-3.5 py-2.5 text-sm outline-none focus:border-bronze"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[10px] uppercase tracking-[0.2em] text-muted">
          Additional Notes (Optional)
        </label>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Specify whether you want enquiry records, chat transcripts, or both deleted..."
          className="w-full border border-charcoal/15 p-3.5 text-sm outline-none focus:border-bronze"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-charcoal px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Deletion Request"}
      </button>
    </form>
  );
}
