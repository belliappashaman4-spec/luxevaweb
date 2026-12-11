"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { useBodyScrollLock } from "@/lib/scroll-lock";

const INITIAL_QUICK_REPLIES = [
  "Complete Home Interiors",
  "Living Room Design",
  "Modular Kitchen",
  "Bedroom Interiors",
  "Office Interiors",
  "Renovation",
  "Something Else",
];

export function AiConciergeWidget({
  brandName = "LuxevaCare",
  phone = "+91 89015 83221",
}: {
  brandName?: string;
  phone?: string;
}) {
  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>(INITIAL_QUICK_REPLIES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [showFallbackForm, setShowFallbackForm] = useState(false);
  const [hasSubmittedContact, setHasSubmittedContact] = useState(false);
  const [errorBanner, setErrorBanner] = useState("");
  const [showPromptBubble, setShowPromptBubble] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useBodyScrollLock(open && isMobileViewport);

  // Fallback / direct consultation form state
  const [directForm, setDirectForm] = useState({
    customer_name: "",
    phone: "",
    email: "",
    project_type: "Complete Home Interiors",
    location: "Bengaluru",
    property_type: "",
    property_size: "",
    budget: "",
    expected_start_date: "",
    requirements: "",
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  const isPortal =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/client-portal") ||
    pathname.startsWith("/mobile-preview");

  // Subtle delayed welcome invitation pill (non-intrusive)
  useEffect(() => {
    if (isPortal) return;
    const t = setTimeout(() => {
      setShowPromptBubble(true);
    }, 5500);
    return () => clearTimeout(t);
  }, [isPortal]);

  // Restore server-side persistent session via HttpOnly cookie
  useEffect(() => {
    if (!open || initialized || isPortal) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/chat", { credentials: "same-origin" });
        if (!res.ok) throw new Error("init failed");
        const data = await res.json();
        if (!active) return;
        setMessages(data.messages || []);
        setConsentGiven(Boolean(data.consentGiven));
        setHasSubmittedContact(Boolean(data.hasSubmittedContact));
        if (Array.isArray(data.quickReplies) && data.quickReplies.length > 0) {
          setQuickReplies(data.quickReplies);
        }
        setInitialized(true);
      } catch {
        if (!active) return;
        setErrorBanner(
          "Live assistant connection interrupted. You can still submit your enquiry directly below."
        );
        setShowFallbackForm(true);
        setInitialized(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, initialized, isPortal]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, showFallbackForm]);

  if (isPortal) return null;

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setErrorBanner("");
    setInput("");
    setLoading(true);

    const optimisticUser: ChatMessage = {
      id: `temp-${Date.now()}`,
      session_id: "pending",
      sender: "user",
      message: trimmed,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          mode: "message",
          message: trimmed,
          consentGiven,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Assistant temporarily unavailable. Please use the enquiry form.");
        if (data.fallbackRequired) setShowFallbackForm(true);
        setLoading(false);
        return;
      }

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        data.userMessage,
        data.assistantMessage,
      ]);
      setQuickReplies(Array.isArray(data.quickReplies) ? data.quickReplies : []);
      if (data.hasSubmittedContact) setHasSubmittedContact(true);
    } catch {
      setErrorBanner(
        "Unable to reach the assistant right now. Use the direct consultation form below so our team receives your enquiry."
      );
      setShowFallbackForm(true);
    } finally {
      setLoading(false);
    }
  }

  async function handleDirectSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    if (!consentGiven) {
      setErrorBanner("Please confirm privacy consent so our design team may contact you.");
      return;
    }
    setErrorBanner("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          mode: "direct_enquiry",
          consentGiven: true,
          directLead: directForm,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || "Please verify your name and phone number.");
        setLoading(false);
        return;
      }

      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      setHasSubmittedContact(true);
      setShowFallbackForm(false);
    } catch {
      setErrorBanner("Network error submitting enquiry. Please try the Contact page or call us.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleConsent(next: boolean) {
    setConsentGiven(next);
    try {
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ mode: "consent", consentGiven: next }),
      });
    } catch {
      // non-fatal
    }
  }

  return (
    <div
      className={`fixed bottom-[76px] right-4 flex flex-col items-end lg:bottom-7 lg:right-7 ${
        open ? "z-[130]" : "z-[80]"
      }`}
    >
      {/* Subtle non-intrusive studio greeting bubble */}
      <AnimatePresence>
        {!open && showPromptBubble && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mb-3 hidden max-w-[270px] border border-charcoal/12 bg-ivory/95 px-4 py-3 text-xs leading-relaxed text-charcoal shadow-lg backdrop-blur-md sm:block"
          >
            <div className="flex items-start justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setOpen(true);
                  setShowPromptBubble(false);
                }}
                className="text-left"
              >
                <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-bronze">
                  Design Concierge
                </span>
                <span className="mt-1 block text-charcoal/85">
                  Planning to transform your space? Explore interior possibilities with us.
                </span>
              </button>
              <button
                type="button"
                aria-label="Dismiss welcome prompt"
                onClick={() => setShowPromptBubble(false)}
                className="text-muted hover:text-charcoal"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consultation Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal={isMobileViewport || undefined}
            aria-label={`${brandName} Interior Design Consultant`}
            className="fixed inset-0 z-[130] flex h-[100dvh] w-full flex-col overflow-hidden bg-ivory lg:static lg:mb-4 lg:h-[min(600px,calc(100dvh-110px))] lg:w-[min(410px,calc(100vw-24px))] lg:border lg:border-charcoal/15 lg:shadow-2xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-ivory/10 bg-obsidian px-4 py-3.5 text-ivory sm:px-5 sm:py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center border border-bronze/50 bg-bronze/15 text-bronze-light">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-editorial text-lg leading-tight tracking-wide">
                    {brandName} Concierge
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/60">
                    Virtual Interior Consultant
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={telHref}
                  title={`Call ${brandName} (${phone})`}
                  aria-label={`Call ${brandName}`}
                  className="inline-flex h-7 w-7 items-center justify-center border border-ivory/25 text-ivory/80 transition-colors hover:border-bronze hover:text-bronze-light"
                >
                  <Phone className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowFallbackForm((v) => !v)}
                  title="Switch to direct consultation form"
                  className={`border px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] transition-colors ${
                    showFallbackForm
                      ? "border-bronze bg-bronze text-ivory"
                      : "border-ivory/25 text-ivory/80 hover:border-ivory/60 hover:text-ivory"
                  }`}
                >
                  {showFallbackForm ? "Chat" : "Brief Form"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close design concierge"
                  className="p-1 text-ivory/70 transition-colors hover:text-ivory"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            {showFallbackForm ? (
              <div
                data-lenis-prevent
                style={{ WebkitOverflowScrolling: "touch" }}
                className="flex-1 overflow-y-auto overscroll-contain touch-pan-y bg-ivory px-5 py-4 pb-10"
              >
                <div className="mb-3 flex items-center gap-2 text-xs text-muted">
                  <ClipboardList className="h-4 w-4 text-bronze" />
                  <span>Share your project brief directly with our Bengaluru architects.</span>
                </div>
                {errorBanner && (
                  <p className="mb-3 border border-amber-800/25 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    {errorBanner}
                  </p>
                )}
                <form onSubmit={handleDirectSubmit} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Name *
                      </label>
                      <input
                        required
                        value={directForm.customer_name}
                        onChange={(e) =>
                          setDirectForm({ ...directForm, customer_name: e.target.value })
                        }
                        placeholder="Your full name"
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Phone *
                      </label>
                      <input
                        required
                        value={directForm.phone}
                        onChange={(e) => setDirectForm({ ...directForm, phone: e.target.value })}
                        placeholder="+91 98..."
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={directForm.email}
                        onChange={(e) => setDirectForm({ ...directForm, email: e.target.value })}
                        placeholder="name@domain.com"
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Service Required
                      </label>
                      <select
                        value={directForm.project_type}
                        onChange={(e) =>
                          setDirectForm({ ...directForm, project_type: e.target.value })
                        }
                        className="w-full border border-charcoal/15 bg-white px-2.5 py-2 text-charcoal outline-none focus:border-bronze"
                      >
                        <option>Complete Home Interiors</option>
                        <option>Living Room Interiors</option>
                        <option>Modular Kitchen Design</option>
                        <option>Bedroom Interiors</option>
                        <option>Wardrobe Design</option>
                        <option>Office Interiors</option>
                        <option>Interior Renovation</option>
                        <option>Custom Furniture and Styling</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Location
                      </label>
                      <input
                        value={directForm.location}
                        onChange={(e) => setDirectForm({ ...directForm, location: e.target.value })}
                        placeholder="e.g., Indiranagar, Bengaluru"
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Estimated Budget
                      </label>
                      <input
                        value={directForm.budget}
                        onChange={(e) => setDirectForm({ ...directForm, budget: e.target.value })}
                        placeholder="e.g., ₹25L – ₹45L"
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Property Size
                      </label>
                      <input
                        value={directForm.property_size}
                        onChange={(e) =>
                          setDirectForm({ ...directForm, property_size: e.target.value })
                        }
                        placeholder="e.g., 2,400 sq. ft. 3BHK"
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                        Expected Start
                      </label>
                      <input
                        value={directForm.expected_start_date}
                        onChange={(e) =>
                          setDirectForm({ ...directForm, expected_start_date: e.target.value })
                        }
                        placeholder="e.g., Next month"
                        className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                      Requirements
                    </label>
                    <textarea
                      rows={2}
                      value={directForm.requirements}
                      onChange={(e) =>
                        setDirectForm({ ...directForm, requirements: e.target.value })
                      }
                      placeholder="Share your aesthetic direction or rooms you'd like to transform..."
                      className="w-full border border-charcoal/15 bg-white px-3 py-2 text-charcoal outline-none focus:border-bronze"
                    />
                  </div>
                  <label className="flex items-start gap-2 pt-1 text-[11px] text-muted">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => toggleConsent(e.target.checked)}
                      className="mt-0.5 accent-bronze"
                    />
                    <span>
                      I consent to {brandName} storing my details to respond to this enquiry.{" "}
                      <Link href="/privacy" className="underline hover:text-charcoal">
                        Privacy Notice
                      </Link>
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 bg-charcoal py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze disabled:opacity-50"
                  >
                    {loading ? "Submitting..." : "Send Consultation Brief"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            ) : (
              <>
                {/* Message Transcript */}
                <div
                  ref={scrollRef}
                  data-lenis-prevent
                  style={{ WebkitOverflowScrolling: "touch" }}
                  className="flex-1 space-y-4 overflow-y-auto overscroll-contain touch-pan-y px-5 py-5"
                >
                  {errorBanner && (
                    <div className="border border-amber-800/25 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
                      <p>{errorBanner}</p>
                      <button
                        type="button"
                        onClick={() => setShowFallbackForm(true)}
                        className="mt-1.5 font-medium underline"
                      >
                        Open direct consultation form →
                      </button>
                    </div>
                  )}

                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[86%] whitespace-pre-line px-4 py-3 text-[13px] leading-relaxed ${
                          msg.sender === "user"
                            ? "bg-charcoal text-ivory"
                            : "border border-charcoal/10 bg-white text-charcoal"
                        }`}
                      >
                        {msg.message}
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-1.5 border border-charcoal/10 bg-white px-4 py-3">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-bronze [animation-delay:-0.25s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-bronze [animation-delay:-0.12s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-bronze" />
                      </div>
                    </div>
                  )}

                  {/* Quick-Reply Options */}
                  {!loading && quickReplies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {quickReplies.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (opt === "Share My Contact Details" || opt === "Yes, Schedule Consultation") {
                              setShowFallbackForm(true);
                            } else {
                              void sendMessage(opt);
                            }
                          }}
                          className="border border-charcoal/18 bg-ivory-deep/70 px-3 py-1.5 text-[11px] text-charcoal transition-colors hover:border-bronze hover:bg-bronze hover:text-ivory"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {hasSubmittedContact && (
                    <div className="flex items-center gap-2 border border-emerald-900/15 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-950">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>Your enquiry is logged with our Bengaluru design studio.</span>
                    </div>
                  )}
                </div>

                {/* Privacy Consent + Input Footer */}
                <div className="border-t border-charcoal/10 bg-ivory-deep/60 px-4 pb-3.5 pt-2.5">
                  <div className="mb-2 flex items-center justify-between gap-2 text-[10px] text-muted">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={consentGiven}
                        onChange={(e) => toggleConsent(e.target.checked)}
                        className="accent-bronze"
                      />
                      <span>Allow studio follow-up if I share contact details</span>
                    </label>
                    <Link
                      href="/privacy"
                      className="inline-flex shrink-0 items-center gap-1 hover:text-charcoal"
                    >
                      <ShieldCheck className="h-3 w-3 text-bronze" />
                      Privacy
                    </Link>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendMessage(input);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Describe your space or ask a question..."
                      className="flex-1 border border-charcoal/15 bg-white px-3.5 py-2.5 text-base text-charcoal outline-none placeholder:text-muted/70 focus:border-bronze sm:text-xs"
                    />
                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      aria-label="Send message"
                      className="flex h-9 w-9 items-center justify-center bg-charcoal text-ivory transition-colors hover:bg-bronze disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Editorial Action Dock: Call Studio + Consult Studio */}
      <div className={`items-center gap-2.5 ${open ? "hidden lg:flex" : "flex"}`}>
        <a
          href={telHref}
          title={`Call ${brandName} (${phone})`}
          aria-label={`Call ${brandName} at ${phone}`}
          className="group hidden items-center gap-2.5 border border-bronze/40 bg-ivory/95 px-4 py-3.5 text-charcoal shadow-xl backdrop-blur-md transition-all duration-300 hover:border-bronze hover:bg-bronze hover:text-ivory lg:flex"
        >
          <Phone className="h-4 w-4 text-bronze transition-colors duration-300 group-hover:text-ivory" />
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] sm:inline">
            Call
          </span>
        </a>

        <button
          type="button"
          onClick={() => {
            setOpen((o) => !o);
            setShowPromptBubble(false);
          }}
          aria-label={open ? "Close interior consultant chat" : "Open interior consultant chat"}
          className="group flex items-center gap-3 border border-bronze/40 bg-obsidian px-5 py-3.5 text-ivory shadow-xl transition-all duration-300 hover:border-bronze hover:bg-charcoal"
        >
          {open ? (
            <X className="h-4 w-4 text-bronze-light" />
          ) : (
            <MessageSquare className="h-4 w-4 text-bronze-light transition-transform duration-300 group-hover:scale-110" />
          )}
          <span className="text-[11px] font-medium uppercase tracking-[0.2em]">
            {open ? "Close" : "Consult Studio"}
          </span>
        </button>
      </div>
    </div>
  );
}
