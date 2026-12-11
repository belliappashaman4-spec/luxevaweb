"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Factory,
  Layers,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { openQuoteModal } from "@/components/BookConsultationModal";

/* ============================================================================
   1. LUXEVACARE PROMISE RIBBON (HomeLane / DesignCafe / Bonito Trust Pillars)
============================================================================ */
export function PromiseRibbon() {
  const pillars = [
    { icon: CalendarClock, title: "45-Day Move-In", sub: "Guaranteed handover timeline" },
    { icon: ShieldCheck, title: "Flat 10-Year Warranty", sub: "Modular cabinetry & hardware" },
    { icon: BadgeCheck, title: "Price-Lock Guarantee", sub: "Zero hidden cost escalation" },
    { icon: Factory, title: "Factory Precision", sub: "German PUR edge-banding" },
    { icon: Layers, title: "146-Point QC Audit", sub: "Multi-stage site inspections" },
    { icon: CreditCard, title: "Easy 0% EMI", sub: "Flexible milestone financing" },
  ];

  return (
    <section className="border-y border-charcoal/12 bg-obsidian text-ivory">
      <div className="mx-auto max-w-[1440px] px-6 py-8 md:px-12">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center border border-ivory/15 bg-brand-navy/40 text-bronze-light">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium tracking-wide text-ivory">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-ivory/65">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   2. TRANSPARENT TURNKEY HOME PACKAGES (Bengaluru & Delhi NCR Official Pricing)
============================================================================ */
const PACKAGES = [
  {
    name: "1 BHK Interiors",
    tag: "Compact Smart",
    price: "₹3.99 Lacs*",
    tnc: "Starting · T&C Applied",
    timeline: "45 Days Delivery",
    featured: false,
    description:
      "Smart space-saving turnkey interiors for urban 1 BHK homes across Bengaluru & Delhi NCR.",
    inclusions: [
      "Modular Straight or L-Shaped Kitchen (BWP Ply + Matte Laminates)",
      "1 Floor-to-Ceiling Modular Wardrobe with Loft Storage",
      "Living Room TV Unit & Entryway Shoe Console",
      "Essential False Ceiling & Warm LED Lighting",
      "3D Design Views & Flat 10-Year Modular Warranty",
    ],
  },
  {
    name: "2 BHK Interiors",
    tag: "Value Turnkey",
    price: "₹6.99 Lacs*",
    tnc: "Starting · T&C Applied",
    timeline: "45 Days Delivery",
    featured: false,
    description:
      "Complete turnkey interiors combining functional modular storage, sleek kitchen ergonomics, and warm lighting.",
    inclusions: [
      "Modular L-Shaped or Parallel Kitchen with Quartz Countertop",
      "2 Full-Height Modular Wardrobes with Soft-Close Hardware",
      "Living Room Feature TV Console & Crockery / Foyer Unit",
      "False Ceiling, Cove Profiles & Bathroom Vanities",
      "Price-Lock BOQ & Flat 10-Year Modular Warranty",
    ],
  },
  {
    name: "3 BHK Interiors",
    tag: "Most Popular",
    price: "₹8.99 Lacs*",
    tnc: "Starting · T&C Applied",
    timeline: "50–60 Days Delivery",
    featured: true,
    description:
      "Our bestselling full-home architectural package featuring matte acrylic/PU shutters, fluted accents, and layered lighting.",
    inclusions: [
      "Designer Modular Kitchen with Tall Appliance & Pantry Tower",
      "3 Full-Height Wardrobes (Sliding / Tinted Glass / Hinged)",
      "Feature TV Wall, Crockery Bar & Arched / Fluted Partition",
      "Master & Guest Bed Back Panels with Bedside Consoles",
      "Dedicated Architect + Live Client Portal Milestone Tracking",
    ],
  },
  {
    name: "4 BHK & Villas",
    tag: "Bespoke Luxury",
    price: "₹15.99 Lacs*",
    tnc: "Starting · T&C Applied",
    timeline: "60–75 Days Delivery",
    featured: false,
    description:
      "Signature full-residence & villa architecture crafted with natural veneers, stone cladding, Blum hardware, and custom furniture.",
    inclusions: [
      "Island / U-Shaped Culinary Kitchen with Blum Hardware",
      "Walk-In Smoked-Glass Dressing Gallery + 4 Bespoke Wardrobes",
      "Sculpted Coffered Ceilings, Wall Moldings & Pooja Sanctuary",
      "Bespoke Lounge Seating, Dining Ensemble & Soft Furnishings",
      "Principal Architect Supervision & White-Glove Handover",
    ],
  },
];

export function TurnkeyPackagesSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="eyebrow">Services Available Across Bengaluru &amp; Delhi NCR</p>
          <h2 className="font-editorial mt-3 text-[clamp(2.1rem,3.8vw,3.5rem)] font-light leading-[1.08] text-charcoal">
            Transparent turnkey pricing for every home size.
          </h2>
        </div>
        <Link
          href="/cost-calculator"
          className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal hover:text-bronze"
        >
          Customize Every Room in Estimator
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {PACKAGES.map((pkg) => (
          <div
            key={pkg.name}
            className={`flex flex-col justify-between border p-7 transition-all duration-300 ${
              pkg.featured
                ? "border-brand-navy bg-obsidian text-ivory shadow-xl"
                : "border-charcoal/14 bg-ivory-deep/55 text-charcoal hover:border-brand-navy/50"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] ${
                    pkg.featured
                      ? "bg-bronze text-ivory"
                      : "bg-brand-navy/10 text-brand-navy"
                  }`}
                >
                  {pkg.tag}
                </span>
                <span
                  className={`text-[10px] uppercase tracking-[0.14em] ${
                    pkg.featured ? "text-bronze-light" : "text-muted"
                  }`}
                >
                  {pkg.timeline}
                </span>
              </div>

              <h3 className="font-editorial mt-5 text-2xl font-light md:text-3xl">{pkg.name}</h3>
              <div className="mt-3">
                <p className="font-editorial text-4xl font-normal">{pkg.price}</p>
                <p
                  className={`mt-1 text-[11px] uppercase tracking-[0.14em] ${
                    pkg.featured ? "text-bronze-light" : "text-bronze"
                  }`}
                >
                  {pkg.tnc}
                </p>
              </div>
              <p
                className={`mt-4 text-xs leading-relaxed ${
                  pkg.featured ? "text-ivory/75" : "text-muted"
                }`}
              >
                {pkg.description}
              </p>

              <ul
                className={`mt-6 space-y-2.5 border-t pt-5 text-xs ${
                  pkg.featured
                    ? "border-ivory/15 text-ivory/85"
                    : "border-charcoal/12 text-charcoal/85"
                }`}
              >
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        pkg.featured ? "text-bronze-light" : "text-bronze"
                      }`}
                    />
                    <span className="leading-relaxed">{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 space-y-2.5 pt-4">
              <button
                type="button"
                onClick={() => openQuoteModal(`${pkg.name} (${pkg.price})`)}
                className={`flex w-full items-center justify-center gap-2 px-4 py-3 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  pkg.featured
                    ? "bg-bronze text-ivory hover:bg-bronze-dark"
                    : "bg-brand-navy text-ivory hover:bg-bronze"
                }`}
              >
                Get Free Consultation
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href="#cost-estimator"
                className={`block w-full border py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  pkg.featured
                    ? "border-ivory/25 text-ivory/85 hover:border-ivory"
                    : "border-charcoal/20 text-charcoal hover:border-bronze hover:text-bronze"
                }`}
              >
                Customize in Estimator
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Home Renovation & Home Automation Custom Quotation Strip */}
      <div className="mt-8 grid items-center gap-6 border border-brand-navy/25 bg-obsidian p-8 text-ivory md:p-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-bronze-light">
            Custom Scope · Bengaluru &amp; Delhi NCR
          </p>
          <h3 className="font-editorial mt-2 text-2xl font-light md:text-3xl">
            Home Renovation &amp; Smart Home Automation
          </h3>
          <p className="mt-2.5 max-w-2xl text-xs leading-relaxed text-ivory/75 md:text-sm">
            Complete structural remodeling, kitchen &amp; bathroom upgrades, civil re-layout, plus
            voice &amp; app-controlled lighting scenes, motorized curtains, smart locks, and climate
            automation. Priced strictly to site assessment and specifications.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          <button
            type="button"
            onClick={() => openQuoteModal("Home Renovation & Home Automation Quotation")}
            className="inline-flex items-center gap-2.5 bg-bronze px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze-dark"
          >
            Enquire Now for Quotation
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-muted">
        *All starting prices are indicative for standard layouts across Bengaluru and Delhi NCR.
        Final quotation depends on site dimensions, finish selection, and civil/automation scope.
        T&amp;C Applied.
      </p>
    </section>
  );
}

/* ============================================================================
   3. INTERACTIVE MODULAR KITCHEN STUDIO (HomeLane / Truww Shape & Finish Explorer)
============================================================================ */
const KITCHEN_SHAPES = [
  {
    id: "l-shaped",
    name: "L-Shaped Kitchen",
    idealFor: "2 & 3 BHK Open Apartments (80 – 140 sq. ft.)",
    startingPrice: "₹2.4 Lakhs*",
    highlight: "Effortless golden work-triangle with open dining sightlines and corner carousel storage.",
    image: "/images/projects/koramangala-kitchen/01-open-kitchen-perspective.jpg",
    features: [
      "Magic Corner & Lemans blind-corner pull-out units",
      "Handleless black Gola-profile shutters & loft cabinetry",
      "Continuous 3000K under-cabinet task lighting",
    ],
  },
  {
    id: "island",
    name: "Peninsula & Island Kitchen",
    idealFor: "Large 3 BHK, 4 BHK & Luxury Villas (140+ sq. ft.)",
    startingPrice: "₹3.8 Lakhs*",
    highlight: "Social breakfast counter with fluted cladding and suspended lighting gantry for entertaining.",
    image: "/images/projects/koramangala-kitchen/04-peninsula-gantry-elevation.jpg",
    features: [
      "Vertically fluted breakfast bar with crisp quartz top",
      "Suspended black-steel & teak planter/lighting gantry",
      "Integrated tall appliance tower with built-in oven & microwave",
    ],
  },
  {
    id: "parallel",
    name: "Parallel / Galley Kitchen",
    idealFor: "Compact & High-Efficiency Homes (70 – 110 sq. ft.)",
    startingPrice: "₹2.2 Lakhs*",
    highlight: "Dedicated wet and dry counters facing each other for maximum Indian cooking workflow.",
    image: "/images/projects/koramangala-kitchen/05-gola-hob-elevation.jpg",
    features: [
      "Separate heavy cooking hob zone & dedicated wet sink counter",
      "Zero wasted corners with full-extension tandem cutlery drawers",
      "Pantry pull-out larders & oil pull-out organizers",
    ],
  },
  {
    id: "u-shaped",
    name: "U-Shaped Kitchen",
    idealFor: "Spacious Family Kitchens (120 – 180 sq. ft.)",
    startingPrice: "₹3.1 Lakhs*",
    highlight: "Three-wall wrap-around countertop delivering generous prep space and abundant storage.",
    image: "/images/projects/koramangala-kitchen/06-wet-zone-glass-niche.jpg",
    features: [
      "Smoked-glass showcase cabinets with warm backlit walnut niches",
      "Dual-zone prep & baking counters with seamless quartz backsplash",
      "Moisture-resistant BWP marine plywood carcass with 10-yr warranty",
    ],
  },
  {
    id: "straight",
    name: "Straight Linear Kitchen",
    idealFor: "1 BHK, Studio & Open Loft Homes (50 – 85 sq. ft.)",
    startingPrice: "₹1.75 Lakhs*",
    highlight: "Clean single-wall architectural elevation that blends seamlessly into studio living areas.",
    image: "/images/projects/koramangala-kitchen/02-fluted-peninsula-tower.jpg",
    features: [
      "Floor-to-ceiling loft cabinets maximizing vertical storage",
      "Concealed chimney ducting & integrated sink splashback",
      "45-day rapid factory production & clean installation",
    ],
  },
];

const FINISH_SWATCHES = [
  { name: "Slate Matte Acrylic", hex: "#5A626A", note: "Scratch-resistant silky sheen" },
  { name: "Royal Navy PU", hex: "#1F598E", note: "Seamless spray-lacquered finish" },
  { name: "Porcelain Gloss", hex: "#EEF1F4", note: "Bright light-reflecting finish" },
  { name: "Warm Walnut Veneer", hex: "#6F4E37", note: "Rich natural architectural timber" },
  { name: "Charcoal Fluted", hex: "#2E353D", note: "Tactile ribbed island paneling" },
];

export function KitchenStudioExplorer() {
  const [selectedId, setSelectedId] = useState(KITCHEN_SHAPES[0].id);
  const [selectedSwatch, setSelectedSwatch] = useState(FINISH_SWATCHES[0].name);
  const active = KITCHEN_SHAPES.find((k) => k.id === selectedId) || KITCHEN_SHAPES[0];

  return (
    <section className="border-y border-charcoal/10 bg-ivory-deep py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Modular Kitchen Configurator</p>
            <h2 className="font-editorial mt-3 text-[clamp(2.1rem,3.8vw,3.4rem)] font-light leading-[1.08] text-charcoal">
              Explore modular kitchen layouts engineered for Indian cooking.
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {KITCHEN_SHAPES.map((shape) => {
              const isActive = shape.id === selectedId;
              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => setSelectedId(shape.id)}
                  className={`px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                    isActive
                      ? "bg-brand-navy text-ivory"
                      : "border border-charcoal/15 bg-ivory text-charcoal hover:border-bronze"
                  }`}
                >
                  {shape.name.replace(" Kitchen", "")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden border border-charcoal/12 bg-stone-warm">
              <Image
                src={active.image}
                alt={active.name}
                fill
                quality={95}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-all duration-700"
              />
              <span className="absolute left-4 top-4 bg-obsidian/90 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-ivory">
                Starting {active.startingPrice}
              </span>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-bronze">
                Ideal For: {active.idealFor}
              </p>
              <h3 className="font-editorial mt-2 text-3xl font-light text-charcoal md:text-4xl">
                {active.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{active.highlight}</p>
            </div>

            <ul className="space-y-2.5 border-y border-charcoal/12 py-5 text-sm text-charcoal/85">
              {active.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-bronze" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {/* Interactive Finish Swatch Picker */}
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted">
                Popular Shutter Finishes — Selected:{" "}
                <span className="text-charcoal">{selectedSwatch}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {FINISH_SWATCHES.map((swatch) => {
                  const activeSwatch = swatch.name === selectedSwatch;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => setSelectedSwatch(swatch.name)}
                      className={`inline-flex items-center gap-2 border px-3 py-1.5 text-xs transition-all ${
                        activeSwatch
                          ? "border-brand-navy bg-ivory font-medium text-charcoal shadow-sm"
                          : "border-charcoal/12 bg-ivory/60 text-muted hover:border-bronze"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-charcoal/20"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      {swatch.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                type="button"
                onClick={() => openQuoteModal(`${active.name} (${selectedSwatch})`)}
                className="inline-flex items-center gap-2.5 bg-bronze px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-brand-navy"
              >
                Get Free Kitchen 3D Layout
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/projects/monolith-kitchen-koramangala"
                className="inline-flex items-center gap-2 border border-charcoal/25 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-brand-navy hover:bg-brand-navy hover:text-ivory"
              >
                View Real Kitchen Project
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   4. COMPARISON MATRIX: LUXEVACARE VS LOCAL CONTRACTORS (Truww / HomeLane)
============================================================================ */
const COMPARISON_ROWS = [
  {
    feature: "3D Visualization Before Production",
    luxeva: "Photorealistic 3D views & complete working drawings approved before work begins",
    local: "Rough hand sketches or guesswork on site with frequent rework",
  },
  {
    feature: "Pricing & BOQ Transparency",
    luxeva: "Itemized line-by-line BOQ with strict Price-Lock Guarantee (zero hidden charges)",
    local: "Lump-sum quotes with frequent mid-project cost escalations",
  },
  {
    feature: "Finish Precision & Materials",
    luxeva: "Factory-engineered panels, German PUR edge-banding, certified BWP ply & Hettich/Blum",
    local: "Manual on-site cutting with uneven laminate edges and unverified ply grade",
  },
  {
    feature: "Timeline Commitment",
    luxeva: "45–60 Day assured move-in timeline tracked stage-by-stage",
    local: "Unpredictable delays stretching 4–6 months with labor absenteeism",
  },
  {
    feature: "Live Project Tracking",
    luxeva: "Private Client Portal for drawings, approvals, milestone updates & site photos",
    local: "Endless phone calls and unplanned site visits to check progress",
  },
  {
    feature: "Warranty & Post-Handover Care",
    luxeva: "Flat 10-Year Modular Warranty backed by dedicated Bengaluru service team",
    local: "Verbal assurances with no formal post-handover accountability",
  },
];

export function ComparisonMatrixSection() {
  return (
    <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
      <div className="mb-12 max-w-2xl">
        <p className="eyebrow">The LuxevaCare Difference · Bengaluru &amp; Delhi NCR</p>
        <h2 className="font-editorial mt-3 text-[clamp(2.1rem,3.8vw,3.4rem)] font-light leading-[1.08] text-charcoal">
          Why homeowners across Bengaluru &amp; Delhi NCR choose LuxevaCare over unorganized contractors.
        </h2>
      </div>

      <div className="overflow-x-auto border border-charcoal/15">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-charcoal/15">
              <th className="bg-ivory-deep p-5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                Evaluation Criteria
              </th>
              <th className="bg-obsidian p-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory">
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-bronze-light" />
                  LuxevaCare Turnkey Studio
                </span>
              </th>
              <th className="bg-ivory-deep p-5 text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                Typical Local Contractors
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal/10 text-sm">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.feature} className="bg-ivory">
                <td className="p-5 font-medium text-charcoal">{row.feature}</td>
                <td className="bg-brand-navy/6 p-5 text-charcoal">
                  <span className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" />
                    <span className="leading-relaxed">{row.luxeva}</span>
                  </span>
                </td>
                <td className="p-5 text-muted">
                  <span className="flex items-start gap-2.5">
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-bronze/75" />
                    <span className="leading-relaxed">{row.local}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ============================================================================
   5. BENGALURU EXPERIENCE CENTRE (Neotown, Hebbagodi — Bonito / DesignCafe)
============================================================================ */
export function ExperienceCentreSection({ settings }: { settings: SiteSettings }) {
  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello LuxevaCare, I'd like to schedule a visit to your Neotown, Hebbagodi Experience Centre."
  )}`;

  return (
    <section className="border-y border-charcoal/10 bg-ivory-deep py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-obsidian p-8 text-ivory md:p-12 lg:col-span-6">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-bronze-light">
                <Building2 className="h-3.5 w-3.5" />
                Bengaluru Experience Centre
              </p>
              <h2 className="font-editorial mt-4 text-[clamp(2rem,3.4vw,3.1rem)] font-light leading-[1.1]">
                Touch, compare & experience finishes before we build your home.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ivory/75">
                Walk through real modular kitchen mockups, fluted timber walls, Hettich & Blum
                fittings, stone palettes, and wardrobe hardware with our architects at our
                Neotown, Hebbagodi studio.
              </p>

              <div className="mt-8 space-y-4 border-t border-ivory/15 pt-6 text-sm text-ivory/85">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-bronze-light" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-bronze-light">
                      Studio Address
                    </p>
                    <p className="mt-1 leading-relaxed">{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-4 w-4 shrink-0 text-bronze-light" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-bronze-light">
                      Direct Line & WhatsApp
                    </p>
                    <a href={telHref} className="mt-1 block hover:text-bronze-light">
                      {settings.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-1 h-4 w-4 shrink-0 text-bronze-light" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-bronze-light">
                      Visiting Hours
                    </p>
                    <p className="mt-1">Monday – Saturday · 10:00 AM – 7:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3 pt-4">
              <button
                type="button"
                onClick={() => openQuoteModal("experience_centre")}
                className="inline-flex items-center gap-2 bg-bronze px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory hover:bg-bronze-dark"
              >
                Book Free Studio Visit
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-ivory/30 px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory hover:border-bronze-light hover:text-bronze-light"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
              {settings.google_maps_link && (
                <a
                  href={settings.google_maps_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-ivory/25 px-5 py-3.5 text-[11px] uppercase tracking-[0.18em] text-ivory/85 hover:border-ivory"
                >
                  Directions →
                </a>
              )}
            </div>
          </div>

          <div className="min-h-[380px] overflow-hidden border border-charcoal/15 bg-stone-warm lg:col-span-6">
            <iframe
              title="LuxevaCare Experience Centre — Neotown, Hebbagodi, Bengaluru"
              src={settings.google_maps_embed_url}
              className="h-full min-h-[380px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   6. INTERACTIVE HOMEOWNER FAQ ACCORDION (HomeLane / DesignCafe / Truww)
============================================================================ */
const FAQS = [
  {
    q: "Which cities does LuxevaCare serve?",
    a: "We deliver complete turnkey interior design, modular kitchens, home renovation, and smart home automation across Bengaluru (Hebbagodi, Electronic City, Indiranagar, Koramangala, Whitefield, HSR Layout, Sarjapur Road & more) and Delhi NCR (South Delhi, Gurugram, Noida, Greater Noida, Faridabad & Ghaziabad).",
  },
  {
    q: "How does LuxevaCare guarantee 45-day interior delivery?",
    a: "Once you sign off on your 3D designs and final BOQ, all modular cabinetry (kitchens, wardrobes, TV consoles, and vanities) is precision-engineered in our factory while civil, electrical, and ceiling work runs in parallel at your site—cutting handover time dramatically without sacrificing craftsmanship.",
  },
  {
    q: "What is covered under your Flat 10-Year Warranty?",
    a: "Our 10-year warranty covers manufacturing defects, peeling/delamination, blistering, and functional failure across all factory-made modular kitchens, wardrobes, and branded hardware (Hettich / Blum / Ebco) under normal residential usage.",
  },
  {
    q: "How are payments structured across the project?",
    a: "We follow a transparent 4-stage milestone schedule: 10% at design booking, 40% upon 3D design & material sign-off to initiate factory production, 40% prior to dispatch and site installation, and the final 10% upon completion & handover inspection. Zero-cost EMI options are also available.",
  },
  {
    q: "Will I see 3D designs and exact pricing before committing to execution?",
    a: "Yes. Every homeowner receives detailed 3D visualizations, material swatch approvals, and an itemized room-by-room BOQ locked with our Price-Lock Guarantee—so there are zero surprises during execution.",
  },
  {
    q: "What core plywood and shutter finishes do you recommend for Indian kitchens?",
    a: "For wet areas such as kitchens and bath vanities, we strictly recommend BWP (Boiling Water Proof) Marine Plywood or moisture-resistant HDHMR paired with German PUR edge-banding, matte acrylic, PU lacquer, or high-pressure laminates.",
  },
  {
    q: "Can I visit the LuxevaCare Experience Centre in person?",
    a: "Absolutely! Visit us at 2, Thirupalya Main Rd, Neotown, Hebbagodi, Bengaluru 560100 (Monday to Saturday, 10 AM – 7 PM) or call +91 89015 83221 to schedule a guided material walkthrough with a senior architect.",
  },
];

export function FaqAccordionSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">Frequently Asked Questions</p>
          <h2 className="font-editorial mt-3 text-[clamp(2rem,3.4vw,3.1rem)] font-light leading-[1.1] text-charcoal">
            Everything you need to know before starting your home interiors.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Still have questions about floor plans, customization, or turnkey budgets? Speak
            directly with our Bengaluru architects.
          </p>
          <button
            type="button"
            onClick={() => openQuoteModal("General Interior Consultation")}
            className="mt-7 inline-flex items-center gap-2.5 bg-brand-navy px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
          >
            Ask an Architect
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-charcoal/12 border-y border-charcoal/12 lg:col-span-8">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="font-editorial text-xl font-light text-charcoal md:text-2xl">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-bronze transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-6 pr-8 text-sm leading-[1.85] text-muted">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
