import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getServiceBySlug, getSiteSettings, listProjects, listServices } from "@/lib/db";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition, ParallaxImage } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };

  const title = service.seo_title || `${service.name} in Bangalore | LuxevaCare`;
  const description = service.seo_description || service.summary;
  const canonical = service.canonical_url || absoluteUrl(`/services/${service.slug}`);
  const ogImg = absoluteUrl(service.og_image || service.hero_image);

  return {
    title,
    description,
    alternates: { canonical },
    robots: service.robots_index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: ogImg, alt: service.image_alt || service.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, settings, allServices, allProjects] = await Promise.all([
    getServiceBySlug(slug),
    getSiteSettings(),
    listServices(true),
    listProjects({ onlyPublished: true }),
  ]);

  if (!service || !service.is_available) {
    notFound();
  }

  const relatedServices = allServices.filter((s) => s.slug !== service.slug).slice(0, 3);
  const relatedProjects = allProjects.slice(0, 2);

  const serviceJsonLd = buildServiceJsonLd(service, settings);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
    { name: service.name, url: `/services/${service.slug}` },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="bg-ivory pb-28 pt-32 md:pt-40">
        <article className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Services", href: "/services" },
              { label: service.name },
            ]}
          />

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">{service.category} Discipline · Bengaluru</p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5vw,4.6rem)] font-light leading-[1.06]">
                {service.name}
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="font-editorial text-2xl font-light italic text-bronze">
                {service.tagline}
              </p>
            </div>
          </div>

          <div className="mt-14">
            <ParallaxImage
              src={service.hero_image}
              alt={service.image_alt || service.name}
              aspectClass="aspect-[16/9]"
              sizes="100vw"
              priority
            />
          </div>

          {/* Core Architectural Description & Scope Deliverables */}
          <div className="mt-20 grid gap-16 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <p className="eyebrow">Architectural Scope</p>
              <h2 className="font-editorial text-3xl font-light md:text-4xl">
                Designed for clarity, crafted for longevity.
              </h2>
              <p className="text-[15px] leading-[1.85] text-muted">{service.summary}</p>
              <p className="text-[15px] leading-[1.85] text-muted">{service.description}</p>
              {service.process_notes && (
                <div className="border-l-2 border-bronze bg-ivory-deep p-6 text-sm leading-relaxed text-charcoal">
                  <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-bronze">
                    Studio Note
                  </span>
                  <p className="mt-2">{service.process_notes}</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="border border-charcoal/12 bg-ivory-deep p-8 md:p-10">
                <p className="eyebrow">Key Deliverables</p>
                <h3 className="font-editorial mt-3 text-2xl font-light">What We Deliver</h3>
                <ul className="mt-6 space-y-4">
                  {service.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-charcoal/85">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-10 border-t border-charcoal/12 pt-8">
                  <Link
                    href={`/contact?service=${encodeURIComponent(service.name)}`}
                    className="flex w-full items-center justify-center gap-3 bg-charcoal px-6 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
                  >
                    Enquire About {service.short_title}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Studies */}
          {service.gallery_images.length > 1 && (
            <div className="mt-24">
              <p className="eyebrow">Visual Studies</p>
              <h2 className="font-editorial mt-3 text-3xl font-light">
                Material & Spatial Direction
              </h2>
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {service.gallery_images.slice(0, 2).map((img, i) => (
                  <div key={i} className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
                    <Image
                      src={img}
                      alt={`${service.name} study ${i + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Portfolio & Other Services */}
          <div className="mt-24 border-t border-charcoal/12 pt-16">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="eyebrow">Explore Further</p>
                <h2 className="font-editorial mt-2 text-3xl font-light">Related Disciplines</h2>
              </div>
              <Link
                href="/services"
                className="text-[11px] uppercase tracking-[0.2em] text-muted hover:text-charcoal"
              >
                All Services →
              </Link>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {relatedServices.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/services/${rel.slug}`}
                  className="group border border-charcoal/10 p-6 transition-colors hover:border-bronze"
                >
                  <span className="text-[10px] uppercase tracking-[0.2em] text-bronze">
                    {rel.category}
                  </span>
                  <h3 className="font-editorial mt-2 text-2xl font-light group-hover:text-bronze">
                    {rel.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                    {rel.summary}
                  </p>
                </Link>
              ))}
            </div>

            {relatedProjects.length > 0 && (
              <div className="mt-16 grid gap-8 md:grid-cols-2">
                {relatedProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.slug}`}
                    className="group flex items-center justify-between border-b border-charcoal/12 pb-5"
                  >
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-bronze">
                        Portfolio · {proj.location}
                      </span>
                      <p className="font-editorial mt-1 text-2xl font-light group-hover:text-bronze">
                        {proj.title}
                      </p>
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-muted group-hover:text-bronze" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </article>
      </div>
    </PageTransition>
  );
}
