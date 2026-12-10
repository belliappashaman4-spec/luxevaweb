import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { listServices } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";
import { TurnkeyPackagesSection } from "@/components/StudioPlatformSections";
import { ProspectusTriggerButton } from "@/components/DigitalProspectus";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/services", {
    title: "Interior Design Services in Bengaluru & Delhi NCR | Pricing & Packages | LuxevaCare",
    description:
      "Turnkey interior design, modular kitchens, home renovation, and smart home automation across Bengaluru & Delhi NCR. 1 BHK from ₹3.99L, 2 BHK from ₹6.99L, 3 BHK from ₹8.99L, 4 BHK & Villas from ₹15.99L (T&C applied).",
    image: "/images/philosophy-materials.jpg",
  });
}

export default async function ServicesPage() {
  const services = await listServices(true);
  const categories = ["Residential", "Commercial", "Bespoke"] as const;

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="bg-ivory pb-28 pt-32 md:pt-40">
        <section className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services" }]} />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">Services Available Across Bengaluru &amp; Delhi NCR</p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5.2vw,4.8rem)] font-light leading-[1.05]">
                Interior design disciplines executed with quiet rigor.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15px] leading-relaxed text-muted">
                Serving homeowners and businesses across{" "}
                <strong className="font-medium text-charcoal">Bengaluru &amp; Delhi NCR</strong>—from
                modular kitchens and full-home turnkey interiors to renovations and smart home
                automation.
              </p>
            </div>
          </div>
        </section>

        {/* Official Turnkey Pricing & Home Renovation / Automation Quotation Band */}
        <div className="mt-16 border-y border-charcoal/10 bg-ivory-deep/50">
          <TurnkeyPackagesSection />
        </div>

        <section className="mx-auto mt-20 max-w-[1440px] space-y-24 px-6 md:px-12">
          {categories.map((cat) => {
            const catServices = services.filter((s) => s.category === cat);
            if (catServices.length === 0) return null;
            return (
              <div key={cat}>
                <div className="mb-10 flex items-baseline justify-between border-b border-charcoal/15 pb-4">
                  <h2 className="font-editorial text-3xl font-light md:text-4xl">
                    {cat} Practice
                  </h2>
                  <span className="text-[11px] uppercase tracking-[0.22em] text-bronze">
                    {catServices.length} {catServices.length === 1 ? "Discipline" : "Disciplines"}
                  </span>
                </div>

                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
                  {catServices.map((svc) => (
                    <Link
                      key={svc.id}
                      href={`/services/${svc.slug}`}
                      data-cursor="VIEW"
                      className="group flex flex-col border-b border-charcoal/12 pb-8"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
                        <Image
                          src={svc.hero_image}
                          alt={svc.image_alt || svc.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                        />
                      </div>
                      <div className="mt-6 flex items-start justify-between gap-4">
                        <h3 className="font-editorial text-2xl font-light text-charcoal transition-colors group-hover:text-bronze">
                          {svc.name}
                        </h3>
                        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bronze" />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted">{svc.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {/* Bottom Consultation Strip */}
        <section className="mx-auto mt-24 max-w-[1440px] px-6 md:px-12">
          <div className="flex flex-col justify-between gap-6 border border-charcoal/12 bg-ivory-deep p-10 md:flex-row md:items-center md:p-14">
            <div className="max-w-xl">
              <p className="eyebrow">Bespoke Scope</p>
              <h2 className="font-editorial mt-3 text-3xl font-light md:text-4xl">
                Unsure which scope fits your residence or workspace?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Share your floor plan or site stage with our Bengaluru &amp; Delhi NCR team for a
                tailored scope recommendation and transparent quotation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ProspectusTriggerButton
                label="Download Digital Prospectus"
                variant="outline"
              />
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-3 bg-charcoal px-7 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
              >
                Request Consultation
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
