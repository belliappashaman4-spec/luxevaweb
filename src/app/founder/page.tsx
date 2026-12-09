import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Compass,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getSiteSettings } from "@/lib/db";
import { absoluteUrl, buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/founder", {
    title: "Anuj Yadav — Founder & COO | LuxevaCare Leadership",
    description:
      "Meet Anuj Yadav, Founder & Chief Operating Officer (COO) of LuxevaCare. With over 8 years in interior design, he leads business operations, turnkey execution, and client relationships in Bengaluru.",
    image: "/images/leadership/anuj-yadav-hd.jpg",
  });
}

const LEADERSHIP_PILLARS = [
  {
    icon: Briefcase,
    number: "01",
    title: "Business Operations & Scale",
    description:
      "Driving streamlined studio processes, factory-grade production workflows, and strict Price-Lock transparency from design sign-off through handover.",
  },
  {
    icon: Compass,
    number: "02",
    title: "Precision Project Execution",
    description:
      "Overseeing multi-stage quality audits, material verification, and disciplined 45-to-60-day turnkey delivery across residential and commercial commissions.",
  },
  {
    icon: Users,
    number: "03",
    title: "Client-Focused Relationships",
    description:
      "Championing transparent communication, live milestone tracking, and lasting post-handover care so every homeowner feels guided at every stage.",
  },
];

export default async function FounderPage() {
  const settings = await getSiteSettings();
  const telHref = `tel:${settings.phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello LuxevaCare, I'd like to connect with your leadership team regarding an interior design consultation."
  )}`;

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "About", url: "/about" },
    { name: "Anuj Yadav — Founder & COO", url: "/founder" },
  ]);

  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Anuj Yadav",
    jobTitle: "Founder & Chief Operating Officer (COO)",
    worksFor: {
      "@type": "Organization",
      name: settings.brand_name || "LuxevaCare",
      url: absoluteUrl("/"),
    },
    image: absoluteUrl("/images/leadership/anuj-yadav-hd.jpg"),
    description:
      "With over 8 years of experience in the interior design industry, Anuj Yadav leads business operations, project execution, and client relationships at Luxeva Care.",
  };

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
      />

      <article className="bg-ivory pb-24 pt-32 md:pt-40">
        {/* Hero Leadership Profile */}
        <section className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "Founder & Leadership" },
            ]}
          />

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Portrait Column */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden border border-charcoal/12 bg-stone-warm shadow-lg">
                <div className="relative aspect-[1024/880] w-full">
                  <Image
                    src="/images/leadership/anuj-yadav-hd.jpg"
                    alt="Anuj Yadav — Founder & Chief Operating Officer (COO) of Luxeva Care"
                    fill
                    priority
                    quality={95}
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-charcoal/12 bg-obsidian px-6 py-4 text-ivory">
                  <div>
                    <p className="font-editorial text-xl font-light tracking-wide">Anuj Yadav</p>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-bronze-light">
                      Founder & Chief Operating Officer (COO)
                    </p>
                  </div>
                  <span className="border border-ivory/20 bg-brand-navy/50 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-ivory">
                    8+ Years Experience
                  </span>
                </div>
              </div>
            </div>

            {/* Bio & Editorial Narrative Column */}
            <div className="lg:col-span-6">
              <p className="eyebrow">Studio Leadership · Luxeva Care</p>
              <h1 className="font-editorial mt-3 text-[clamp(2.6rem,5vw,4.6rem)] font-light leading-[1.04] text-charcoal">
                Anuj Yadav
              </h1>
              <p className="mt-2 text-sm font-medium uppercase tracking-[0.2em] text-brand-navy">
                Founder & Chief Operating Officer (COO)
              </p>

              <div className="mt-8 space-y-5 border-t border-charcoal/12 pt-8 text-[15px] leading-[1.85] text-charcoal/85">
                <p>
                  With over <strong className="font-semibold text-charcoal">8 years of experience in the interior design industry</strong>,
                  Anuj Yadav brings extensive industry knowledge, operational expertise, and a
                  passion for creating exceptional living and working spaces.
                </p>
                <p>
                  As Founder &amp; COO of Luxeva Care, he leads business operations, project
                  execution, and client relationships, ensuring every project reflects the
                  brand&apos;s commitment to quality, innovation, and precision.
                </p>
                <p>
                  His vision is to transform spaces through thoughtful design, seamless execution,
                  and customer-focused solutions.
                </p>
              </div>

              {/* Quick Highlights */}
              <div className="mt-9 grid grid-cols-3 gap-4 border-y border-charcoal/12 py-6">
                <div>
                  <p className="font-editorial text-3xl font-light text-charcoal md:text-4xl">
                    8+ Yrs
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-bronze">
                    Industry Experience
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-3xl font-light text-charcoal md:text-4xl">
                    End-to-End
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-bronze">
                    Turnkey Execution
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-3xl font-light text-charcoal md:text-4xl">
                    10-Yr
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-bronze">
                    Quality Assurance
                  </p>
                </div>
              </div>

              {/* Direct Action Buttons */}
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2.5 bg-brand-navy px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
                >
                  Schedule a Consultation
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 border border-charcoal/25 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-bronze hover:text-bronze"
                >
                  <Phone className="h-3.5 w-3.5 text-bronze" />
                  {settings.phone}
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-brand-navy/30 bg-ivory-deep px-5 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-navy hover:text-ivory"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Vision Pull-Quote Band */}
        <section className="mt-24 bg-obsidian py-20 text-ivory md:py-24">
          <div className="mx-auto max-w-[1100px] px-6 text-center md:px-12">
            <Award className="mx-auto h-6 w-6 text-bronze-light" />
            <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.26em] text-bronze-light">
              Leadership Vision
            </p>
            <blockquote className="font-editorial mt-6 text-[clamp(1.8rem,3.6vw,3.1rem)] font-light leading-[1.25] text-ivory">
              “Transforming spaces through thoughtful design, seamless execution, and
              customer-focused solutions—where every detail reflects our commitment to quality,
              innovation, and precision.”
            </blockquote>
            <p className="mt-6 text-xs uppercase tracking-[0.24em] text-ivory/65">
              — Anuj Yadav · Founder &amp; COO, Luxeva Care
            </p>
          </div>
        </section>

        {/* Leadership Focus Pillars */}
        <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12">
          <div className="mb-12 max-w-2xl">
            <p className="eyebrow">Core Leadership Focus</p>
            <h2 className="font-editorial mt-3 text-[clamp(2rem,3.6vw,3.3rem)] font-light leading-[1.1] text-charcoal">
              Guiding every Luxeva Care commission from concept to handover.
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {LEADERSHIP_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.number}
                  className="border border-charcoal/12 bg-ivory-deep/60 p-8 transition-colors hover:border-brand-navy/45"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-editorial text-3xl font-light text-bronze">
                      {pillar.number}
                    </span>
                    <Icon className="h-5 w-5 text-brand-navy" />
                  </div>
                  <h3 className="font-editorial mt-5 text-2xl font-light text-charcoal">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.8] text-muted">{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Experience Centre & Portfolio CTA */}
        <section className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="grid items-center gap-8 border border-charcoal/12 bg-ivory-deep p-8 md:p-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow inline-flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5" />
                Visit Our Bengaluru Studio
              </p>
              <h2 className="font-editorial mt-3 text-3xl font-light text-charcoal md:text-4xl">
                Meet our team at the Neotown, Hebbagodi Experience Centre.
              </h2>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-brand-navy" />
                {settings.address}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 bg-brand-navy px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
              >
                Explore Portfolio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/cost-calculator"
                className="inline-flex items-center gap-2 border border-charcoal/25 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal hover:border-bronze hover:text-bronze"
              >
                Cost Estimator
              </Link>
            </div>
          </div>
        </section>
      </article>
    </PageTransition>
  );
}
