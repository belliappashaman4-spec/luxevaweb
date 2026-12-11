import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteContent, getSiteSettings } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";
import { ContactFormClient } from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/contact", {
    title: "Contact LuxevaCare | Book an Interior Design Consultation in Bangalore",
    description:
      "Connect with LuxevaCare in Bengaluru to discuss residential interiors, modular kitchens, renovations, or commercial office architecture.",
    image: "/images/hero-living.jpg",
  });
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const [{ service }, settings, content] = await Promise.all([
    searchParams,
    getSiteSettings(),
    getSiteContent(),
  ]);

  const waUrl = `https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello LuxevaCare, I would like to schedule an interior design consultation in Bengaluru."
  )}`;

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Contact", url: "/contact" },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="bg-ivory pb-36 pt-28 md:pt-40 lg:pb-28">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">Private Studio Consultation</p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5.2vw,4.8rem)] font-light leading-[1.05]">
                Let’s shape a space around the way you live.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15px] leading-relaxed text-muted">
                Arrange a studio appointment in Bengaluru or share your property plans for a
                thoughtful initial dialogue.
              </p>
            </div>
          </div>

          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ContactFormClient initialService={service || ""} />
            </div>

            <div className="space-y-8 lg:col-span-5">
              <div className="border border-charcoal/12 bg-ivory-deep p-8 md:p-10">
                <p className="eyebrow">Bengaluru Studio</p>
                <h2 className="font-editorial mt-2 text-3xl font-light">Direct Channels</h2>

                <div className="mt-8 space-y-6 text-sm">
                  <div className="flex items-start gap-4">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Address</p>
                      <p className="mt-1 leading-relaxed text-charcoal">{settings.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Telephone</p>
                      <a
                        href={`tel:${settings.phone.replace(/\s+/g, "")}`}
                        className="mt-1 block text-charcoal hover:text-bronze"
                      >
                        {settings.phone}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-1 block text-charcoal hover:text-bronze"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                </div>

                <p className="mt-6 border-t border-charcoal/10 pt-5 text-xs text-muted">
                  {content.footer.studioHours}
                </p>

                <div className="mt-6 space-y-3">
                  <a
                    href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                    className="flex w-full items-center justify-center gap-3 bg-charcoal px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
                  >
                    <Phone className="h-4 w-4" />
                    Call Studio · {settings.phone}
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-3 border border-charcoal bg-transparent px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal transition-colors hover:bg-charcoal hover:text-ivory"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Enquiry
                  </a>
                </div>
              </div>

              {/* Google Maps Integration */}
              <div className="overflow-hidden border border-charcoal/12 bg-stone-warm">
                <iframe
                  title="LuxevaCare Bengaluru Studio Location"
                  src={settings.google_maps_embed_url}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0 grayscale-[25%] contrast-[0.95]"
                />
                <div className="flex items-center justify-between bg-white px-5 py-3 text-xs">
                  <span className="text-muted">Bengaluru, Karnataka</span>
                  <a
                    href={settings.google_maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="uppercase tracking-[0.18em] text-bronze hover:underline"
                  >
                    Open in Maps →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
