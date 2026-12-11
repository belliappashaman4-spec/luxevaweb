"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type HomeType = "1 BHK" | "2 BHK" | "3 BHK" | "4 BHK" | "Villa / Duplex";
type KitchenLayout = "L-Shaped" | "U-Shaped" | "Parallel" | "Island" | "Straight";
type FinishTier = "essential" | "premium" | "luxe";

interface RoomConfig {
  kitchen: boolean;
  livingDining: boolean;
  bedrooms: number;
  wardrobes: number;
  bathrooms: number;
  falseCeiling: boolean;
  poojaStudy: boolean;
}

const HOME_PRESETS: Record<HomeType, RoomConfig> = {
  "1 BHK": {
    kitchen: true,
    livingDining: true,
    bedrooms: 1,
    wardrobes: 1,
    bathrooms: 1,
    falseCeiling: true,
    poojaStudy: false,
  },
  "2 BHK": {
    kitchen: true,
    livingDining: true,
    bedrooms: 2,
    wardrobes: 2,
    bathrooms: 2,
    falseCeiling: true,
    poojaStudy: false,
  },
  "3 BHK": {
    kitchen: true,
    livingDining: true,
    bedrooms: 3,
    wardrobes: 3,
    bathrooms: 2,
    falseCeiling: true,
    poojaStudy: true,
  },
  "4 BHK": {
    kitchen: true,
    livingDining: true,
    bedrooms: 4,
    wardrobes: 4,
    bathrooms: 3,
    falseCeiling: true,
    poojaStudy: true,
  },
  "Villa / Duplex": {
    kitchen: true,
    livingDining: true,
    bedrooms: 4,
    wardrobes: 5,
    bathrooms: 4,
    falseCeiling: true,
    poojaStudy: true,
  },
};

const TIER_INFO: Record<
  FinishTier,
  {
    name: string;
    badge?: string;
    multiplier: number;
    specs: string;
    timeline: string;
  }
> = {
  essential: {
    name: "Essential",
    multiplier: 1.0,
    specs: "BWP Marine Ply · Matte Laminates · Soft-Close Channels · Granite/Quartz",
    timeline: "45 Days Handover",
  },
  premium: {
    name: "Premium",
    badge: "Most Chosen",
    multiplier: 1.38,
    specs: "HDHMR & BWP · Matte Acrylic / PU · Quartz Worktops · Hettich Hardware",
    timeline: "50–60 Days Handover",
  },
  luxe: {
    name: "Luxe Bespoke",
    badge: "Signature",
    multiplier: 1.85,
    specs: "Natural Veneer & Fluted Glass · Italian Marble · Blum Hardware · Custom Millwork",
    timeline: "60–75 Days Handover",
  },
};

const KITCHEN_ADDON: Record<KitchenLayout, number> = {
  Straight: 0,
  Parallel: 0.45,
  "L-Shaped": 0.65,
  "U-Shaped": 1.1,
  Island: 1.75,
};

const BASE_STARTING_LACS: Record<HomeType, number> = {
  "1 BHK": 3.99,
  "2 BHK": 6.99,
  "3 BHK": 8.99,
  "4 BHK": 15.99,
  "Villa / Duplex": 15.99,
};

function formatLakhs(val: number): string {
  return `₹${val.toFixed(2)}L`;
}

export function InteriorCostCalculator({
  whatsappNumber = "918901583221",
  phone = "+91 89015 83221",
  compactHeading = false,
}: {
  whatsappNumber?: string;
  phone?: string;
  compactHeading?: boolean;
}) {
  const [homeType, setHomeType] = useState<HomeType>("3 BHK");
  const [rooms, setRooms] = useState<RoomConfig>(HOME_PRESETS["3 BHK"]);
  const [kitchenLayout, setKitchenLayout] = useState<KitchenLayout>("L-Shaped");
  const [tier, setTier] = useState<FinishTier>("premium");

  // Lead unlock form
  const [name, setName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState<"Bengaluru" | "Delhi NCR">("Bengaluru");
  const [locality, setLocality] = useState("Bengaluru");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function selectHomeType(next: HomeType) {
    setHomeType(next);
    setRooms(HOME_PRESETS[next]);
  }

  const estimate = useMemo(() => {
    const preset = HOME_PRESETS[homeType];
    const starter = BASE_STARTING_LACS[homeType];

    // Delta adjustments from the standard preset for that home size
    let delta = 0;
    if (rooms.kitchen !== preset.kitchen) delta += rooms.kitchen ? 1.8 : -1.8;
    if (rooms.kitchen) delta += KITCHEN_ADDON[kitchenLayout] - KITCHEN_ADDON["L-Shaped"];
    if (rooms.livingDining !== preset.livingDining) delta += rooms.livingDining ? 1.2 : -1.2;
    delta += (rooms.bedrooms - preset.bedrooms) * 0.85;
    delta += (rooms.wardrobes - preset.wardrobes) * 0.75;
    delta += (rooms.bathrooms - preset.bathrooms) * 0.4;
    if (rooms.falseCeiling !== preset.falseCeiling) delta += rooms.falseCeiling ? 0.9 : -0.9;
    if (rooms.poojaStudy !== preset.poojaStudy) delta += rooms.poojaStudy ? 0.55 : -0.55;

    const mult = TIER_INFO[tier].multiplier;
    const low = Math.max(starter, (starter + delta) * mult);
    const high = low * 1.18;
    const monthlyEmi = Math.round(((low + high) / 2) * 100000 / 24);

    return {
      low,
      high,
      monthlyEmi,
      rangeText: `${formatLakhs(low)} – ${formatLakhs(high)}`,
    };
  }, [homeType, rooms, kitchenLayout, tier]);

  const summaryText = `Hi LuxevaCare, I used the Interior Cost Estimator: ${homeType} (${TIER_INFO[tier].name} tier, ${kitchenLayout} kitchen, ${rooms.bedrooms} bedrooms, ${rooms.wardrobes} wardrobes). Estimated range: ${estimate.rangeText}. Please share a detailed BOQ & free 3D design consultation.`;

  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    summaryText
  )}`;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2 || leadPhone.trim().length < 7) {
      setError("Please enter your name and a valid mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || `${leadPhone.replace(/[^0-9]/g, "")}@estimate.luxevacare.com`,
          phone: leadPhone.trim(),
          project_type: `${homeType} Interior Estimate (${TIER_INFO[tier].name})`,
          location: locality.trim() || "Bengaluru",
          estimated_budget: estimate.rangeText,
          message: `Cost Calculator Breakdown: ${homeType} | Tier: ${TIER_INFO[tier].name} | Kitchen: ${
            rooms.kitchen ? kitchenLayout : "Excluded"
          } | Living/Dining: ${rooms.livingDining ? "Yes" : "No"} | Bedrooms: ${
            rooms.bedrooms
          } | Wardrobes: ${rooms.wardrobes} | Bathrooms: ${rooms.bathrooms} | False Ceiling: ${
            rooms.falseCeiling ? "Yes" : "No"
          } | Pooja/Study: ${rooms.poojaStudy ? "Yes" : "No"} | Estimate: ${estimate.rangeText}`,
          source: "cost_calculator",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit estimate request. Please try calling us.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError(`Network issue. Please call ${phone} or tap WhatsApp to receive your BOQ.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div id="cost-estimator" className="scroll-mt-24">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow inline-flex items-center gap-2">
            <Calculator className="h-3.5 w-3.5" />
            Instant Interior Price Estimator
          </p>
          <h2
            className={`font-editorial mt-3 font-light leading-[1.08] text-charcoal ${
              compactHeading
                ? "text-[clamp(2rem,3.6vw,3.3rem)]"
                : "text-[clamp(2.3rem,4.6vw,4.2rem)]"
            }`}
          >
            Calculate your Bengaluru &amp; Delhi NCR interior budget in 60 seconds.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          Starting from ₹3.99L (1 BHK), ₹6.99L (2 BHK), ₹8.99L (3 BHK), and ₹15.99L (4 BHK &amp;
          Villas). T&amp;C Applied.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Interactive Configurator */}
        <div className="min-w-0 space-y-8 border border-charcoal/12 bg-ivory p-4 sm:p-6 md:p-10 lg:col-span-7 lg:space-y-9">
          {/* Step 1: Service Region + Home Configuration */}
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze">
                01 · Select Region &amp; Home Configuration
              </p>
              <div className="inline-flex border border-charcoal/15">
                {(["Bengaluru", "Delhi NCR"] as const).map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => {
                      setCity(region);
                      setLocality(region);
                    }}
                    className={`px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                      city === region
                        ? "bg-bronze text-ivory"
                        : "bg-ivory text-charcoal hover:text-bronze"
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {(Object.keys(HOME_PRESETS) as HomeType[]).map((type) => {
                const active = homeType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => selectHomeType(type)}
                    className={`border px-3 py-3 text-center text-xs font-medium tracking-wide transition-all ${
                      active
                        ? "border-brand-navy bg-brand-navy text-ivory shadow-sm"
                        : "border-charcoal/15 bg-ivory-deep/50 text-charcoal hover:border-bronze"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Rooms & Scope */}
          <div className="border-t border-charcoal/10 pt-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze">
              02 · Customize Rooms & Scope
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { key: "bedrooms" as const, label: "Bedrooms (Bed + Back Panel)" },
                { key: "wardrobes" as const, label: "Modular Wardrobes" },
                { key: "bathrooms" as const, label: "Bath Vanities & Mirrors" },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between border border-charcoal/12 bg-ivory-deep/40 px-4 py-3"
                >
                  <span className="text-xs font-medium text-charcoal">{item.label}</span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.label}`}
                      onClick={() =>
                        setRooms((r) => ({ ...r, [item.key]: Math.max(0, r[item.key] - 1) }))
                      }
                      className="flex h-7 w-7 items-center justify-center border border-charcoal/20 text-charcoal hover:border-bronze hover:text-bronze"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-sm font-medium text-charcoal">
                      {rooms[item.key]}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.label}`}
                      onClick={() =>
                        setRooms((r) => ({ ...r, [item.key]: Math.min(8, r[item.key] + 1) }))
                      }
                      className="flex h-7 w-7 items-center justify-center border border-charcoal/20 text-charcoal hover:border-bronze hover:text-bronze"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}

              {[
                { key: "kitchen" as const, label: "Modular Kitchen" },
                { key: "livingDining" as const, label: "Living & Dining (TV + Crockery)" },
                { key: "falseCeiling" as const, label: "False Ceiling & LED Lighting" },
                { key: "poojaStudy" as const, label: "Pooja Unit / Study / Foyer" },
              ].map((toggle) => {
                const checked = rooms[toggle.key];
                return (
                  <button
                    key={toggle.key}
                    type="button"
                    onClick={() => setRooms((r) => ({ ...r, [toggle.key]: !r[toggle.key] }))}
                    className={`flex items-center justify-between border px-4 py-3 text-left transition-colors ${
                      checked
                        ? "border-brand-navy/50 bg-brand-navy/8 text-charcoal"
                        : "border-charcoal/12 bg-ivory text-muted hover:border-charcoal/30"
                    }`}
                  >
                    <span className="text-xs font-medium">{toggle.label}</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] ${
                        checked
                          ? "bg-brand-navy text-ivory"
                          : "border border-charcoal/20 text-muted"
                      }`}
                    >
                      {checked ? "Included" : "Add"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Kitchen Shape */}
          {rooms.kitchen && (
            <div className="border-t border-charcoal/10 pt-8">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze">
                03 · Modular Kitchen Layout
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {(Object.keys(KITCHEN_ADDON) as KitchenLayout[]).map((layout) => {
                  const active = kitchenLayout === layout;
                  return (
                    <button
                      key={layout}
                      type="button"
                      onClick={() => setKitchenLayout(layout)}
                      className={`border px-4 py-2 text-xs font-medium transition-colors ${
                        active
                          ? "border-bronze bg-bronze text-ivory"
                          : "border-charcoal/15 text-charcoal hover:border-bronze"
                      }`}
                    >
                      {layout}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Finish Package Tier */}
          <div className="border-t border-charcoal/10 pt-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze">
              {rooms.kitchen ? "04" : "03"} · Select Material & Finish Package
            </p>
            <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
              {(["essential", "premium", "luxe"] as FinishTier[]).map((t) => {
                const info = TIER_INFO[t];
                const active = tier === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTier(t)}
                    className={`flex flex-col justify-between border p-4 text-left transition-all ${
                      active
                        ? "border-brand-navy bg-brand-navy text-ivory shadow-md"
                        : "border-charcoal/15 bg-ivory-deep/35 text-charcoal hover:border-bronze"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-xl font-medium">{info.name}</span>
                        {info.badge && (
                          <span
                            className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.16em] ${
                              active ? "bg-bronze text-ivory" : "bg-bronze/12 text-bronze-dark"
                            }`}
                          >
                            {info.badge}
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-2 text-[11px] leading-relaxed ${
                          active ? "text-ivory/80" : "text-muted"
                        }`}
                      >
                        {info.specs}
                      </p>
                    </div>
                    <p
                      className={`mt-4 border-t pt-2.5 text-[10px] uppercase tracking-[0.18em] ${
                        active
                          ? "border-ivory/20 text-bronze-light"
                          : "border-charcoal/10 text-bronze"
                      }`}
                    >
                      {info.timeline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Live Estimate & BOQ Capture Card */}
        <div className="min-w-0 flex flex-col justify-between bg-obsidian p-5 text-ivory sm:p-7 md:p-10 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-ivory/15 pb-5">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.24em] text-bronze-light">
                  Estimated Turnkey Investment
                </p>
                <p className="font-editorial mt-2 text-3xl font-light text-ivory sm:text-4xl md:text-5xl">
                  {estimate.rangeText}
                </p>
              </div>
              <Sparkles className="h-6 w-6 shrink-0 text-bronze-light" />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-b border-ivory/15 pb-5 text-xs">
              <div className="bg-ivory/6 p-3">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-bronze-light">
                  0% EMI Option
                </span>
                <span className="mt-1 block font-medium text-ivory">
                  ₹{estimate.monthlyEmi.toLocaleString("en-IN")} / mo*
                </span>
              </div>
              <div className="bg-ivory/6 p-3">
                <span className="block text-[10px] uppercase tracking-[0.18em] text-bronze-light">
                  Delivery Promise
                </span>
                <span className="mt-1 block font-medium text-ivory">
                  {TIER_INFO[tier].timeline}
                </span>
              </div>
            </div>

            {/* Truww / HomeLane-style Transparent Payment Milestones */}
            <div className="mt-5 border-b border-ivory/15 pb-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-ivory/60">
                Milestone Payment Schedule
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-center text-[10px] sm:grid-cols-4 sm:gap-1.5">
                {[
                  { pct: "10%", lbl: "Booking" },
                  { pct: "40%", lbl: "3D Sign-Off" },
                  { pct: "40%", lbl: "Factory Ready" },
                  { pct: "10%", lbl: "Handover" },
                ].map((m) => (
                  <div key={m.lbl} className="border border-ivory/15 py-2">
                    <span className="block font-medium text-bronze-light">{m.pct}</span>
                    <span className="text-[9px] text-ivory/70">{m.lbl}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Lead Unlock Form */}
            {submitted ? (
              <div className="mt-6 border border-ivory/20 bg-ivory/8 p-5">
                <CheckCircle2 className="h-6 w-6 text-bronze-light" />
                <h3 className="font-editorial mt-3 text-2xl font-light text-ivory">
                  Estimate Unlocked & Received
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                  Thank you, {name}. Our senior Bengaluru interior architect will share your
                  itemized {homeType} ({TIER_INFO[tier].name}) BOQ and schedule your complimentary
                  3D design consultation.
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-bronze px-4 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory hover:bg-bronze-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                  Get Instant Copy on WhatsApp
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                <p className="text-xs font-medium text-ivory/90">
                  Unlock detailed room-by-room BOQ & Free 3D Design Consultation:
                </p>
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-ivory/20 bg-ivory/8 px-3.5 py-2.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-bronze-light focus:outline-none"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number *"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full border border-ivory/20 bg-ivory/8 px-3.5 py-2.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-bronze-light focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Locality (Bengaluru or Delhi NCR)"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full border border-ivory/20 bg-ivory/8 px-3.5 py-2.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-bronze-light focus:outline-none"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email (Optional — for PDF BOQ)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-ivory/20 bg-ivory/8 px-3.5 py-2.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-bronze-light focus:outline-none"
                />
                {error && <p className="text-xs text-bronze-light">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2.5 bg-bronze px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze-dark disabled:opacity-60"
                >
                  {submitting ? "Preparing Your BOQ..." : "Get Free Detailed Quote & 3D Design"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/15 pt-4 text-[11px] text-ivory/70">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-bronze-light" />
              10-Yr Warranty · Price-Lock Guarantee
            </span>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-bronze-light hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Estimate
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
