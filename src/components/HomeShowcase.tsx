"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Expand, Phone, X } from "lucide-react";
import {
  AnimatedCounter,
  FadeReveal,
  LineReveal,
  ParallaxImage,
} from "./MotionPrimitives";
import { InteriorCostCalculator } from "./InteriorCostCalculator";
import { openQuoteModal } from "./BookConsultationModal";
import { DigitalProspectusSection, openProspectusModal } from "./DigitalProspectus";
import { useBodyScrollLock } from "@/lib/scroll-lock";
import {
  ComparisonMatrixSection,
  ExperienceCentreSection,
  FaqAccordionSection,
  KitchenStudioExplorer,
  PromiseRibbon,
  TurnkeyPackagesSection,
} from "./StudioPlatformSections";
import type {
  ProjectItem,
  ServiceItem,
  SiteContentBundle,
  SiteSettings,
} from "@/lib/types";

gsap.registerPlugin(ScrollTrigger);

const HERO_SCENES = [
  {
    src: "/images/portfolio/dining/Dining_01.jpg",
    title: "Architectural Dining Salon",
    detail: "Sculptural dark dining table, architectural stone stairwell & warm slatted timber screen",
  },
  {
    src: "/images/portfolio/living-rooms/Living_Rooms_01.jpg",
    title: "Signature Living Lounge",
    detail: "Sunlit teak-clad living pavilion, tactile stone surfaces & calm architectural proportions",
  },
  {
    src: "/images/portfolio/apartments/Apartments_01.jpg",
    title: "Open-Plan Residence Pavilion",
    detail: "Warm timber paneling, tailored linen seating & seamless kitchen-to-veranda sightlines",
  },
];

const LOOKBOOK_FRAMES = [
  // Living Rooms (5)
  { src: "/images/portfolio/living-rooms/Living_Rooms_01.jpg", category: "Living Rooms", caption: "Warm backlit display niches, sculpted brass ring chandelier & tailored neutral lounge." },
  { src: "/images/portfolio/living-rooms/Living_Rooms_02.jpg", category: "Living Rooms", caption: "Contemporary Bengaluru living room balancing fluted wood & warm ambient cove light." },
  { src: "/images/portfolio/living-rooms/Living_Rooms_03.jpg", category: "Living Rooms", caption: "Refined family lounge with marble focal surfaces & full-height sheer drapery." },
  { src: "/images/portfolio/living-rooms/Living_Rooms_04.jpg", category: "Living Rooms", caption: "Evening formal drawing room layered with natural stone, wood & bronze highlights." },
  { src: "/images/portfolio/living-rooms/Living_Rooms_05.jpg", category: "Living Rooms", caption: "Calm architectural living area curated with warm textures & minimalist proportions." },
  // Bedrooms (5)
  { src: "/images/portfolio/bedrooms/Bedrooms_01.jpg", category: "Bedrooms", caption: "Master bedroom suite with floor-to-ceiling fluted walnut paneling & warm pendant lighting." },
  { src: "/images/portfolio/bedrooms/Bedrooms_02.jpg", category: "Bedrooms", caption: "Serene luxury bedroom layered in warm beige upholstery & concealed cove illumination." },
  { src: "/images/portfolio/bedrooms/Bedrooms_03.jpg", category: "Bedrooms", caption: "Bespoke master suite combining tailored linen textures & architectural timber framing." },
  { src: "/images/portfolio/bedrooms/Bedrooms_04.jpg", category: "Bedrooms", caption: "Contemporary luxury bedroom designed for quiet warmth & soft daylight control." },
  { src: "/images/portfolio/bedrooms/Bedrooms_05.jpg", category: "Bedrooms", caption: "Backlit veined marble headboard wall framed by brass trim & walnut millwork." },
  // Kitchens (5)
  { src: "/images/portfolio/kitchens/Kitchens_01.jpg", category: "Kitchens", caption: "Walnut upper cabinetry, book-matched marble backsplash & waterfall culinary island." },
  { src: "/images/portfolio/kitchens/Kitchens_02.jpg", category: "Kitchens", caption: "Architectural island kitchen with dark veined stone cladding & warm brass pendants." },
  { src: "/images/portfolio/kitchens/Kitchens_03.jpg", category: "Kitchens", caption: "Handleless dual-tone modular kitchen with integrated oven towers & under-cabinet lighting." },
  { src: "/images/portfolio/kitchens/Kitchens_04.jpg", category: "Kitchens", caption: "Modern European-style modular kitchen engineered for contemporary Bengaluru living." },
  { src: "/images/portfolio/kitchens/Kitchens_05.jpg", category: "Kitchens", caption: "Minimalist culinary workspace pairing warm timber, honed stone & clean illumination." },
  // Wardrobes (3)
  { src: "/images/portfolio/wardrobes/Wardrobes_01.jpg", category: "Wardrobes", caption: "Walk-in dressing gallery with tinted glass shutters, warm LED channels & center ottoman." },
  { src: "/images/portfolio/wardrobes/Wardrobes_02.jpg", category: "Wardrobes", caption: "Custom floor-to-ceiling wardrobe joinery with warm vertical shelf illumination." },
  { src: "/images/portfolio/wardrobes/Wardrobes_03.jpg", category: "Wardrobes", caption: "Boutique-inspired luxury dressing room organized in warm walnut & smoked glass." },
  // Dining (3)
  { src: "/images/portfolio/dining/Dining_01.jpg", category: "Dining", caption: "Formal dining room featuring a monolithic dark marble table & sculptural brass chandelier." },
  { src: "/images/portfolio/dining/Dining_02.jpg", category: "Dining", caption: "Warm intimate dining salon framed by timber paneling & brushed metal accents." },
  { src: "/images/portfolio/dining/Dining_03.jpg", category: "Dining", caption: "Contemporary luxury dining setting uniting upholstered seating & warm architectural light." },
  // Bathrooms (3)
  { src: "/images/portfolio/bathrooms/Bathrooms_01.jpg", category: "Bathrooms", caption: "Spa-inspired marble bathroom with backlit floating vanity, brass tapware & glass enclosure." },
  { src: "/images/portfolio/bathrooms/Bathrooms_02.jpg", category: "Bathrooms", caption: "Warm honed stone bathroom crafted with concealed mirror illumination & natural oak vanity." },
  { src: "/images/portfolio/bathrooms/Bathrooms_03.jpg", category: "Bathrooms", caption: "Minimalist luxury bath suite uniting frameless glass, warm stone & subtle ambient glow." },
  // Apartments (3)
  { src: "/images/portfolio/apartments/Apartments_01.jpg", category: "Apartments", caption: "Complete open-plan luxury apartment flowing seamlessly across living, dining & kitchen." },
  { src: "/images/portfolio/apartments/Apartments_02.jpg", category: "Apartments", caption: "Turnkey contemporary Bengaluru residence unified by marble flooring & warm cove ceilings." },
  { src: "/images/portfolio/apartments/Apartments_03.jpg", category: "Apartments", caption: "Cohesive full-home architectural layout designed around natural light & generous scale." },
  // Interior Details (3)
  { src: "/images/portfolio/details/Interior_Details_01.jpg", category: "Details", caption: "Close-up of fluted timber, brushed brass trim, veined marble & warm concealed LED grazing." },
  { src: "/images/portfolio/details/Interior_Details_02.jpg", category: "Details", caption: "Architectural junction uniting vertical fluted walnut, brushed brass inlay & honed marble." },
  { src: "/images/portfolio/details/Interior_Details_03.jpg", category: "Details", caption: "Precision craftsmanship detail showcasing natural textures, hardware & lighting balance." },
];

const LOOKBOOK_CATEGORIES = [
  "All",
  "Living Rooms",
  "Bedrooms",
  "Kitchens",
  "Wardrobes",
  "Dining",
  "Bathrooms",
  "Apartments",
  "Details",
] as const;

export function HomeShowcase({
  content,
  settings,
  projects,
  services,
}: {
  content: SiteContentBundle;
  settings: SiteSettings;
  projects: ProjectItem[];
  services: ServiceItem[];
}) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const horizontalSectionRef = useRef<HTMLElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const interludeRef = useRef<HTMLDivElement>(null);
  const interludeImgRef = useRef<HTMLDivElement>(null);

  const [heroIdx, setHeroIdx] = useState(0);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState(0);
  const [lookbookCategory, setLookbookCategory] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  useBodyScrollLock(lightboxIdx !== null);

  const hero = content.homepage_hero;
  const heroScenes = [
    {
      ...HERO_SCENES[0],
      src: hero.heroImage || HERO_SCENES[0].src,
    },
    HERO_SCENES[1],
    HERO_SCENES[2],
  ];

  const visibleLookbook = useMemo(() => {
    if (lookbookCategory === "All") return LOOKBOOK_FRAMES;
    return LOOKBOOK_FRAMES.filter((f) => f.category === lookbookCategory);
  }, [lookbookCategory]);

  // Auto-advance cinematic hero frames smoothly every 6.5s (respects reduced motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroScenes.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroScenes.length]);

  // Keyboard navigation for Lookbook Lightbox
  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? null : (i + 1) % visibleLookbook.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + visibleLookbook.length) % visibleLookbook.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, visibleLookbook.length]);

  // GSAP ScrollTrigger effects: Hero scale, Horizontal Gallery Pin, Full-screen Interlude
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (heroSectionRef.current && heroMediaRef.current) {
        gsap.fromTo(
          heroMediaRef.current,
          { scale: 1.0, yPercent: 0 },
          {
            scale: 1.14,
            yPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: heroSectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      if (interludeRef.current && interludeImgRef.current) {
        gsap.fromTo(
          interludeImgRef.current,
          { scale: 1.14, yPercent: -7 },
          {
            scale: 1.02,
            yPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: interludeRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const track = horizontalTrackRef.current;
        const container = horizontalSectionRef.current;
        if (!track || !container) return;

        const scrollDistance = track.scrollWidth - window.innerWidth + 96;
        if (scrollDistance > 60) {
          gsap.to(track, {
            x: -scrollDistance,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              pin: true,
              scrub: 1,
              start: "top top",
              end: () => `+=${scrollDistance}`,
              invalidateOnRefresh: true,
            },
          });
        }
      });
    });

    return () => ctx.revert();
  }, [projects.length]);

  const intro = content.homepage_intro;
  const philosophy = content.homepage_philosophy;
  const whyChoose = content.homepage_why_choose;
  const process = content.homepage_process;
  const stats = content.homepage_stats;
  const testimonials = content.testimonials;
  const cta = content.homepage_cta;

  const heroLines = hero.headline.includes(".")
    ? hero.headline
        .split(".")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => `${s}.`)
    : [hero.headline];

  const activeService = services[hoveredServiceIdx] || services[0];
  const currentScene = heroScenes[heroIdx];

  return (
    <div className="bg-ivory text-charcoal">
      {/* =====================================================================
          1. CINEMATIC MULTI-FRAME ARCHITECTURAL HERO
      ===================================================================== */}
      <section
        ref={heroSectionRef}
        className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-obsidian text-ivory"
      >
        <div
          ref={heroMediaRef}
          className="absolute inset-0 h-full w-full will-change-transform"
        >
          <AnimatePresence mode="sync">
            <motion.div
              key={currentScene.src}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1.0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full"
            >
              <Image
                src={currentScene.src}
                alt={currentScene.title}
                fill
                priority
                sizes="100vw"
                className="animate-ken-burns object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/35 to-obsidian/45" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-14 pt-36 md:px-12 md:pb-20">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.26em] text-ivory/80">
                {hero.eyebrow}
              </p>
              <LineReveal
                as="h1"
                lines={heroLines}
                className="font-editorial text-[clamp(2.8rem,6.4vw,5.6rem)] font-light leading-[1.03] text-ivory"
              />
            </div>

            <div className="lg:col-span-4 lg:pb-2">
              <FadeReveal delay={0.35}>
                <p className="text-sm leading-relaxed text-ivory/85 md:text-[15px]">
                  {hero.subheading}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={hero.primaryCtaHref || "/projects"}
                    className="group inline-flex items-center gap-3 bg-ivory px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-all duration-300 hover:bg-bronze hover:text-ivory"
                  >
                    {hero.primaryCtaLabel || "Explore Projects"}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuoteModal("Hero Free Consultation")}
                    className="inline-flex items-center gap-2 border border-ivory/45 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-all duration-300 hover:border-bronze hover:bg-bronze"
                  >
                    Get Free Consultation
                  </button>
                  <a
                    href="#cost-estimator"
                    className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-bronze-light underline-offset-4 hover:underline"
                  >
                    Calculate Cost →
                  </a>
                  <button
                    type="button"
                    onClick={() => openProspectusModal()}
                    className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory/85 underline-offset-4 hover:text-bronze-light hover:underline"
                  >
                    Download Prospectus ↓
                  </button>
                </div>
              </FadeReveal>
            </div>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-6 border-t border-ivory/15 pt-6 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-6">
              {heroScenes.map((scene, idx) => (
                <button
                  key={scene.title}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  className={`group flex flex-col text-left transition-opacity ${
                    idx === heroIdx ? "opacity-100" : "opacity-50 hover:opacity-85"
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-[0.22em] text-bronze-light">
                    0{idx + 1} · {scene.title}
                  </span>
                  <span className="mt-1.5 h-[1.5px] w-28 overflow-hidden bg-ivory/25">
                    <span
                      className={`block h-full bg-ivory transition-all duration-700 ${
                        idx === heroIdx ? "w-full" : "w-0"
                      }`}
                    />
                  </span>
                </button>
              ))}
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <span className="text-[10px] uppercase tracking-[0.26em] text-ivory/65">
                Scroll to experience
              </span>
              <span className="h-[1px] w-10 bg-ivory/50" />
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          1B. LUXEVACARE PROMISE & GUARANTEE RIBBON
      ===================================================================== */}
      <PromiseRibbon />

      {/* =====================================================================
          2. INTRODUCTION TO LUXEVACARE — ARCHITECTURAL PHOTO ESSAY
      ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-36">
        <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <FadeReveal>
              <p className="eyebrow">{intro.eyebrow}</p>
              <h2 className="font-editorial mt-5 text-[clamp(2.1rem,3.6vw,3.35rem)] font-light leading-[1.12] text-charcoal">
                {intro.headline}
              </h2>
              <div className="mt-8 space-y-5 text-[15px] leading-[1.8] text-muted">
                {intro.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-8">
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-3 border-b border-charcoal/40 pb-2 text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-bronze hover:text-bronze"
                >
                  Discover the Studio
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </FadeReveal>

            <div className="mt-14 grid grid-cols-2 gap-5">
              <div>
                <ParallaxImage
                  src="/images/studio/lounge-teak-paneling.jpg"
                  alt="Contemporary Indian living room with floor-to-ceiling teak veneer wall paneling and cream leather seating"
                  aspectClass="aspect-[4/5]"
                  sizes="(max-width: 1024px) 46vw, 19vw"
                />
                <p className="mt-3 text-xs tracking-wide text-muted">
                  Teak veneer wall paneling & cream leather lounge.
                </p>
              </div>
              <div>
                <ParallaxImage
                  src="/images/studio/lounge-panda-marble.jpg"
                  alt="Backlit panda-veined marble TV console, matching stone coffee table, olive leather lounge chair, and timber ceiling ring light"
                  aspectClass="aspect-[4/5]"
                  sizes="(max-width: 1024px) 46vw, 19vw"
                />
                <p className="mt-3 text-xs tracking-wide text-muted">
                  Backlit veined marble console & luminous ceiling halo.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-7">
            <div>
              <ParallaxImage
                src="/images/studio/living-marble-ceiling.jpg"
                alt="Luxury contemporary Indian living room with veined marble media wall, wooden ceiling track lights, terracotta sofa, and sculptural bronze partition"
                aspectClass="aspect-[16/9]"
                sizes="(max-width: 1024px) 100vw, 58vw"
                cursorLabel="EXPLORE"
              />
              <p className="mt-3 text-xs tracking-wide text-muted">
                Book-matched veined marble wall, timber ceiling with linear track lighting & custom bronze divider.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <ParallaxImage
                  src="/images/studio/living-foyer-portal.jpg"
                  alt="Warm contemporary living lounge with terracotta velvet sofa, bouclé armchair, and dark Emperador marble foyer portal"
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 768px) 100vw, 28vw"
                />
                <p className="mt-3 text-xs text-muted">
                  Terracotta lounge, bouclé accent seating & dark Emperador marble foyer portal.
                </p>
              </div>
              <div>
                <ParallaxImage
                  src="/images/studio/living-fluted-glass.jpg"
                  alt="Modern living space featuring fluted glass sliding balcony door, veined marble cladding, circular pendant light, and matte bronze display shelving"
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 768px) 100vw, 28vw"
                />
                <p className="mt-3 text-xs text-muted">
                  Fluted glass balcony enclosure, veined marble cladding & bespoke bronze shelving.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. FEATURED PROJECTS — HORIZONTAL SCROLLING GALLERY
      ===================================================================== */}
      <section
        ref={horizontalSectionRef}
        className="overflow-hidden border-y border-charcoal/10 bg-ivory-deep py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-16"
      >
        <div className="mx-auto mb-10 flex w-full max-w-[1440px] flex-col justify-between gap-6 px-6 md:flex-row md:items-end md:px-12">
          <div>
            <p className="eyebrow">Curated Residences & Spaces</p>
            <h2 className="font-editorial mt-3 text-[clamp(2.1rem,3.8vw,3.5rem)] font-light leading-[1.08]">
              Featured Projects
            </h2>
          </div>
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:text-bronze"
          >
            View Complete Portfolio
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div
          ref={horizontalTrackRef}
          className="flex gap-7 overflow-x-auto px-6 pb-4 md:px-12 lg:overflow-visible lg:pb-0"
        >
          {projects.map((project, idx) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              data-cursor="VIEW"
              className="group relative flex w-[84vw] shrink-0 flex-col sm:w-[62vw] lg:w-[44vw] xl:w-[39vw]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-warm">
                <Image
                  src={project.cover_image}
                  alt={project.cover_image_alt || project.title}
                  fill
                  quality={95}
                  sizes="(max-width: 768px) 84vw, 44vw"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/15" />
                <span className="absolute left-4 top-4 bg-ivory/92 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-charcoal">
                  {project.category}
                </span>
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-charcoal/12 pb-5">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                    0{idx + 1} · {project.location}
                  </span>
                  <h3 className="font-editorial mt-1.5 text-2xl font-light text-charcoal transition-colors group-hover:text-bronze md:text-3xl">
                    {project.title}
                  </h3>
                </div>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bronze" />
              </div>
              <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
                {project.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================================
          3B. INTERACTIVE INTERIOR COST ESTIMATOR (HomeLane / Truww / DesignCafe)
      ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
        <InteriorCostCalculator
          whatsappNumber={settings.whatsapp_number}
          phone={settings.phone}
          compactHeading
        />
      </section>

      {/* =====================================================================
          3C. TRANSPARENT BENGALURU & DELHI NCR TURNKEY PACKAGES
      ===================================================================== */}
      <div className="border-t border-charcoal/10 bg-ivory">
        <TurnkeyPackagesSection />
      </div>

      {/* =====================================================================
          3C-2. DIGITAL PROSPECTUS DOWNLOAD (GATED BY NAME, EMAIL & PHONE)
      ===================================================================== */}
      <DigitalProspectusSection whatsappNumber={settings.whatsapp_number} />

      {/* =====================================================================
          3D. INTERACTIVE MODULAR KITCHEN SHAPE & FINISH CONFIGURATOR
      ===================================================================== */}
      <KitchenStudioExplorer />

      {/* =====================================================================
          4. SERVICES OVERVIEW — INTERACTIVE EDITORIAL INDEX
      ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-36">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">Capabilities</p>
            <h2 className="font-editorial mt-4 text-[clamp(2.1rem,3.8vw,3.5rem)] font-light leading-[1.1]">
              End-to-end architectural interiors, tailored to modern Indian living.
            </h2>
          </div>
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal hover:text-bronze"
          >
            All {services.length} Services
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="divide-y divide-charcoal/12 border-y border-charcoal/12 lg:col-span-7">
            {services.slice(0, 8).map((service, idx) => {
              const active = idx === hoveredServiceIdx;
              return (
                <Link
                  key={service.id}
                  href={`/services/${service.slug}`}
                  onMouseEnter={() => setHoveredServiceIdx(idx)}
                  onFocus={() => setHoveredServiceIdx(idx)}
                  className="group flex items-center justify-between gap-6 py-6 transition-colors"
                >
                  <div className="flex items-baseline gap-6">
                    <span className="text-[11px] font-medium tracking-[0.2em] text-bronze">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3
                        className={`font-editorial text-2xl font-light transition-colors md:text-[1.85rem] ${
                          active ? "text-bronze" : "text-charcoal group-hover:text-bronze"
                        }`}
                      >
                        {service.name}
                      </h3>
                      <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted">
                        {service.tagline}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bronze" />
                </Link>
              );
            })}
          </div>

          <div className="hidden lg:sticky lg:top-28 lg:col-span-5 lg:block">
            {activeService && (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-warm">
                  <Image
                    key={activeService.slug}
                    src={activeService.hero_image}
                    alt={activeService.image_alt || activeService.name}
                    fill
                    sizes="40vw"
                    className="object-cover transition-all duration-700"
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>{activeService.name}</span>
                  <span className="uppercase tracking-[0.18em] text-bronze">
                    {activeService.category}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. FULL-SCREEN ARCHITECTURAL IMAGE TRANSITION INTERLUDE
      ===================================================================== */}
      <section
        ref={interludeRef}
        className="relative h-[68vh] min-h-[440px] w-full overflow-hidden bg-obsidian"
      >
        <div ref={interludeImgRef} className="absolute inset-0 h-full w-full will-change-transform">
          <Image
            src="/images/portfolio/apartments/Apartments_02.jpg"
            alt="Full luxury Bengaluru residence living and dining perspective"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-obsidian/48" />
        </div>
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-end px-6 pb-16 md:px-12">
          <p className="font-editorial max-w-2xl text-3xl font-light leading-snug text-ivory md:text-5xl">
            “Quiet proportion, honest stone, and warm light that evolves gracefully from morning to dusk.”
          </p>
        </div>
      </section>

      {/* =====================================================================
          6. DESIGN PHILOSOPHY — STICKY STORYTELLING SECTION
      ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-36">
        <div className="grid items-start gap-16 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="eyebrow">{philosophy.eyebrow}</p>
            <h2 className="font-editorial mt-4 text-[clamp(2.2rem,3.8vw,3.4rem)] font-light leading-[1.1]">
              {philosophy.headline}
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted">{philosophy.intro}</p>
            <div className="mt-10">
              <ParallaxImage
                src={philosophy.image || "/images/portfolio/details/Interior_Details_02.jpg"}
                alt={philosophy.imageAlt || "Fluted walnut, brushed brass inlay, and veined marble detail"}
                aspectClass="aspect-[4/3]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
            </div>
          </div>

          <div className="space-y-12 lg:col-span-7 lg:pl-10 lg:pt-8">
            {philosophy.pillars.map((pillar) => (
              <FadeReveal key={pillar.number} className="border-t border-charcoal/12 pt-10">
                <span className="font-editorial text-4xl font-light text-bronze/80">
                  {pillar.number}
                </span>
                <h3 className="font-editorial mt-4 text-3xl font-light text-charcoal">
                  {pillar.title}
                </h3>
                <p className="mt-4 max-w-xl text-[15px] leading-[1.8] text-muted">
                  {pillar.description}
                </p>
              </FadeReveal>
            ))}

            <div className="border-t border-charcoal/12 pt-14">
              <p className="eyebrow">{whyChoose.eyebrow}</p>
              <h3 className="font-editorial mt-3 text-3xl font-light leading-snug">
                {whyChoose.headline}
              </h3>
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                {whyChoose.items.map((item) => (
                  <FadeReveal key={item.title} className="space-y-2.5">
                    <h4 className="text-sm font-medium uppercase tracking-[0.14em] text-charcoal">
                      {item.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-muted">{item.description}</p>
                  </FadeReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7B. LUXEVACARE STUDIO VS LOCAL CONTRACTORS COMPARISON MATRIX
      ===================================================================== */}
      <div className="border-t border-charcoal/10">
        <ComparisonMatrixSection />
      </div>

      {/* =====================================================================
          8. STUDIO METRICS
      ===================================================================== */}
      <section className="border-y border-charcoal/10 bg-ivory-deep">
        <div className="mx-auto max-w-[1440px] px-6 py-20 md:px-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {stats.items.map((stat) => (
              <div key={stat.label} className="border-l border-charcoal/15 pl-6">
                <p className="font-editorial text-5xl font-light text-charcoal md:text-6xl">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-bronze">
                  {stat.label}
                </p>
                <p className="mt-1.5 text-xs text-muted">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. FIVE-STAGE DESIGN PROCESS — STICKY TIMELINE
      ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-36">
        <div className="grid items-start gap-14 lg:grid-cols-12">
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <p className="eyebrow">{process.eyebrow}</p>
            <h2 className="font-editorial mt-4 text-[clamp(2rem,3.4vw,3.1rem)] font-light leading-[1.12]">
              {process.headline}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Every project is accompanied by a private Client Portal where drawings, material
              approvals, site updates, and milestones stay transparent.
            </p>
            <Link
              href="/client-portal"
              className="mt-8 inline-flex items-center gap-2 border-b border-charcoal/35 pb-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal hover:border-bronze hover:text-bronze"
            >
              Client Portal Overview
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-charcoal/12 border-t border-charcoal/12 lg:col-span-8">
            {process.steps.map((s) => (
              <FadeReveal
                key={s.step}
                className="grid gap-4 py-9 md:grid-cols-12 md:items-baseline"
              >
                <div className="md:col-span-3">
                  <span className="font-editorial text-3xl font-light text-bronze">{s.step}</span>
                  <span className="ml-3 text-[10px] uppercase tracking-[0.2em] text-muted">
                    {s.durationNote}
                  </span>
                </div>
                <div className="md:col-span-9">
                  <h3 className="font-editorial text-2xl font-light text-charcoal">{s.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.description}</p>
                </div>
              </FadeReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. CLIENT PERSPECTIVES
      ===================================================================== */}
      <section className="bg-obsidian py-24 text-ivory md:py-32">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-bronze-light">
                Client Perspectives
              </p>
              <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3.3rem)] font-light">
                Reflections on spaces we’ve shaped.
              </h2>
            </div>
            {testimonials.items.some((t) => t.isPlaceholder) && (
              <p className="max-w-xs text-[11px] text-ivory/45">{testimonials.note}</p>
            )}
          </div>

          <div className="mt-14 grid gap-10 border-t border-ivory/12 pt-12 lg:grid-cols-3">
            {testimonials.items.map((t) => (
              <FadeReveal key={t.id} className="flex flex-col justify-between space-y-8">
                <blockquote className="font-editorial text-2xl font-light leading-relaxed text-ivory/90">
                  “{t.quote}”
                </blockquote>
                <div className="border-t border-ivory/10 pt-5">
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-ivory">
                    {t.author}
                  </p>
                  <p className="mt-1 text-xs text-ivory/55">
                    {t.projectType} · {t.location}
                  </p>
                </div>
              </FadeReveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          11. COMPLETE 30-IMAGE VISUAL LOOKBOOK WITH CATEGORY FILTERS & LIGHTBOX
      ===================================================================== */}
      <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Signature Collection · 30 Curated Studies</p>
            <h2 className="font-editorial mt-3 text-3xl font-light md:text-4xl">
              Architectural Interior Lookbook
            </h2>
          </div>
          {settings.instagram_url && (
            <a
              href={settings.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal hover:text-bronze"
            >
              Follow @luxevacare
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-10 flex flex-wrap gap-2 border-y border-charcoal/12 py-4">
          {LOOKBOOK_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setLookbookCategory(cat);
                setLightboxIdx(null);
              }}
              className={`px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors ${
                lookbookCategory === cat
                  ? "bg-charcoal text-ivory"
                  : "border border-charcoal/15 text-charcoal/75 hover:border-bronze hover:text-charcoal"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleLookbook.slice(0, lookbookCategory === "All" ? 12 : 30).map((frame, i) => (
            <button
              key={frame.src}
              type="button"
              onClick={() => setLightboxIdx(i)}
              data-cursor="OPEN"
              className="group text-left"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
                <Image
                  src={frame.src}
                  alt={frame.caption}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/20" />
                <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-ivory/90 text-charcoal opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-bronze">
                {frame.category}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{frame.caption}</p>
            </button>
          ))}
        </div>

        {lookbookCategory === "All" && (
          <div className="mt-10 text-center">
            <Link
              href="/projects"
              className="inline-flex items-center gap-3 border border-charcoal/25 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-bronze hover:bg-charcoal hover:text-ivory"
            >
              Explore All 30 Images Across Full Portfolio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

      {/* Full-Screen Lookbook Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && visibleLookbook[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-lenis-prevent
            className="fixed inset-0 z-[130] flex h-[100dvh] flex-col justify-between overflow-y-auto overscroll-none bg-obsidian/96 p-5 text-ivory backdrop-blur-md md:p-10"
            onClick={() => setLightboxIdx(null)}
          >
            <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-bronze-light">
                  {String(lightboxIdx + 1).padStart(2, "0")} /{" "}
                  {String(visibleLookbook.length).padStart(2, "0")} ·{" "}
                  {visibleLookbook[lightboxIdx].category}
                </p>
                <p className="mt-1 text-sm text-ivory/80">
                  {visibleLookbook[lightboxIdx].caption}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close gallery view"
                onClick={() => setLightboxIdx(null)}
                className="border border-ivory/25 p-2.5 text-ivory hover:border-bronze hover:text-bronze-light"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="relative mx-auto my-6 h-[68vh] w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={visibleLookbook[lightboxIdx].src}
                alt={visibleLookbook[lightboxIdx].caption}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-center gap-4" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + visibleLookbook.length) % visibleLookbook.length
                  )
                }
                className="inline-flex items-center gap-2 border border-ivory/25 px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] hover:border-bronze"
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visibleLookbook.length)}
                className="inline-flex items-center gap-2 border border-ivory/25 px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] hover:border-bronze"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          11B. BENGALURU EXPERIENCE CENTRE (NEOTOWN, HEBBAGODI)
      ===================================================================== */}
      <ExperienceCentreSection settings={settings} />

      {/* =====================================================================
          11C. INTERACTIVE HOMEOWNER FAQ ACCORDION
      ===================================================================== */}
      <FaqAccordionSection />

      {/* =====================================================================
          12. PRIVATE CONSULTATION CTA BAND
      ===================================================================== */}
      <section className="border-t border-charcoal/10 bg-ivory-deep">
        <div className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
          <div className="grid items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow">{cta.eyebrow}</p>
              <h2 className="font-editorial mt-4 text-[clamp(2.4rem,4.6vw,4.4rem)] font-light leading-[1.06]">
                {cta.headline}
              </h2>
              <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">
                {cta.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-4 lg:col-span-4 lg:justify-end">
              <Link
                href={cta.buttonHref || "/contact"}
                className="group inline-flex items-center gap-3 bg-charcoal px-8 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-bronze"
              >
                {cta.buttonLabel || "Schedule a Consultation"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-2.5 border border-charcoal/30 px-6 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-charcoal transition-colors hover:border-bronze hover:bg-charcoal hover:text-ivory"
              >
                <Phone className="h-3.5 w-3.5 text-bronze" />
                Call Studio
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
