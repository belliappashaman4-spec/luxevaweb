import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getSiteContent } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { AnimatedCounter, FadeReveal, PageTransition, ParallaxImage } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/about", {
    title: "About LuxevaCare | Architectural Interior Design Studio in Bangalore",
    description:
      "Learn about LuxevaCare's architectural philosophy, mission, craftsmanship standards, and interior design team in Bengaluru.",
    image: "/images/studio-atelier.jpg",
  });
}

export default async function AboutPage() {
  const content = await getSiteContent();
  const about = content.about_content;
  const stats = content.homepage_stats;
  const team = content.team_members;
  const philosophy = content.homepage_philosophy;

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "About Us", url: "/about" },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="bg-ivory pb-24 pt-32 md:pt-40">
        {/* Editorial Intro */}
        <section className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">{about.eyebrow}</p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5.2vw,4.8rem)] font-light leading-[1.05]">
                {about.headline}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15px] leading-relaxed text-muted">{about.lead}</p>
            </div>
          </div>

          <div className="mt-14">
            <ParallaxImage
              src={about.studioImage || "/images/studio-atelier.jpg"}
              alt={about.studioImageAlt || "LuxevaCare studio table"}
              aspectClass="aspect-[16/8]"
              sizes="100vw"
              priority
            />
          </div>
        </section>

        {/* Story & Philosophy */}
        <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12 md:py-32">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">Practice & Philosophy</p>
              <h2 className="font-editorial mt-4 text-3xl font-light leading-snug md:text-4xl">
                {philosophy.headline}
              </h2>
            </div>
            <div className="space-y-6 text-[15px] leading-[1.85] text-muted lg:col-span-7">
              {about.storyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="mt-20 grid gap-10 border-y border-charcoal/12 py-16 md:grid-cols-2">
            <FadeReveal className="md:pr-10">
              <p className="eyebrow">01 · Purpose</p>
              <h2 className="font-editorial mt-3 text-3xl font-light">{about.missionTitle}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">{about.missionBody}</p>
            </FadeReveal>
            <FadeReveal className="border-t border-charcoal/12 pt-10 md:border-l md:border-t-0 md:pl-12 md:pt-0">
              <p className="eyebrow">02 · Direction</p>
              <h2 className="font-editorial mt-3 text-3xl font-light">{about.visionTitle}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">{about.visionBody}</p>
            </FadeReveal>
          </div>
        </section>

        {/* Design Approach & Craftsmanship */}
        <section className="bg-ivory-deep py-24">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <div className="grid gap-16 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <p className="eyebrow">Methodology</p>
                <h2 className="font-editorial mt-4 text-3xl font-light md:text-4xl">
                  {about.approachTitle}
                </h2>
                <div className="mt-10 divide-y divide-charcoal/12 border-t border-charcoal/12">
                  {about.approachSteps.map((step, i) => (
                    <div key={step.title} className="py-7">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                        0{i + 1}
                      </span>
                      <h3 className="font-editorial mt-2 text-2xl font-light">{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-8 lg:col-span-6">
                <ParallaxImage
                  src="/images/portfolio/details/Interior_Details_02.jpg"
                  alt="Fluted walnut millwork, brushed brass inlay, and veined natural marble detailing"
                  aspectClass="aspect-[4/3]"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                />
                <div>
                  <p className="eyebrow">Material Discipline</p>
                  <h2 className="font-editorial mt-3 text-3xl font-light">
                    {about.craftsmanshipTitle}
                  </h2>
                  <p className="mt-4 text-[15px] leading-[1.8] text-muted">
                    {about.craftsmanshipBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Studio Metrics */}
        <section className="mx-auto max-w-[1440px] px-6 py-24 md:px-12">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {stats.items.map((stat) => (
              <div key={stat.label} className="border-l border-charcoal/15 pl-6">
                <p className="font-editorial text-5xl font-light">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-bronze">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs text-muted">{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Studio Leadership / Team Profiles (Editable in Admin) */}
        <section className="border-t border-charcoal/12 pt-24">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">People Behind the Practice</p>
                <h2 className="font-editorial mt-3 text-3xl font-light md:text-4xl">
                  Studio Leadership
                </h2>
              </div>
              <Link
                href="/founder"
                className="inline-flex items-center gap-2 border-b border-charcoal/35 pb-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:border-bronze hover:text-bronze"
              >
                Meet Founder Anuj Yadav
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {team.items.map((member) => (
                <div key={member.id} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone-warm">
                    <Image
                      src={member.image || "/images/studio-atelier.jpg"}
                      alt={member.name}
                      fill
                      quality={95}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="font-editorial mt-5 text-2xl font-light">{member.name}</h3>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-bronze">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{member.bio}</p>
                </div>
              ))}
            </div>

            <div className="mt-20 flex flex-col items-start justify-between gap-6 border-t border-charcoal/12 pt-14 md:flex-row md:items-center">
              <div>
                <h2 className="font-editorial text-3xl font-light">
                  Planning a residential or commercial commission in Bengaluru?
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Meet our studio leads for a private spatial consultation.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 bg-charcoal px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
              >
                Schedule Consultation
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
