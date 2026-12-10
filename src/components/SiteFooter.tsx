"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { FooterContent, ServiceItem, SiteSettings } from "@/lib/types";
import { ProspectusTriggerButton } from "@/components/DigitalProspectus";

export function SiteFooter({
  settings,
  footer,
  services,
}: {
  settings: SiteSettings;
  footer: FooterContent;
  services: ServiceItem[];
}) {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/client-portal") ||
    pathname.startsWith("/mobile-preview")
  )
    return null;

  return (
    <footer className="bg-obsidian text-ivory">
      <div className="h-[3px] w-full bg-gradient-to-r from-brand-navy via-brand-navy to-brand-crimson" />
      <div className="mx-auto max-w-[1440px] px-6 pb-28 pt-24 md:px-12 lg:pb-14">
        <div className="grid gap-14 border-b border-ivory/12 pb-16 lg:grid-cols-12">
          {/* Studio Identity */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3.5">
              <div className="relative h-10 w-10 bg-ivory p-1">
                <Image
                  src={settings.logo_url || "/images/luxevacare-logo.png"}
                  alt={`${settings.brand_name} logo`}
                  fill
                  sizes="40px"
                  className="object-contain p-0.5"
                />
              </div>
              <div>
                <p className="font-editorial text-2xl tracking-[0.06em] uppercase">
                  {settings.brand_name}
                </p>
                <p className="text-[10px] uppercase tracking-[0.24em] text-bronze-light">
                  Bengaluru &amp; Delhi NCR · Interior Architecture
                </p>
              </div>
            </Link>
            <p className="mt-7 max-w-sm text-sm leading-relaxed text-ivory/65">
              {footer.statement}
            </p>
            <p className="mt-5 text-xs text-ivory/45">{footer.studioHours}</p>
          </div>

          {/* Disciplines */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze-light">
              Disciplines
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/70">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.slug}>
                  <Link
                    href={`/services/${svc.slug}`}
                    className="transition-colors hover:text-ivory"
                  >
                    {svc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze-light">
              Studio
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/70">
              <li><Link href="/projects" className="hover:text-ivory">Portfolio</Link></li>
              <li><Link href="/services" className="hover:text-ivory">All Services</Link></li>
              <li><Link href="/cost-calculator" className="hover:text-ivory">Cost Estimator</Link></li>
              <li><ProspectusTriggerButton label="Digital Prospectus (PDF)" variant="link" /></li>
              <li><Link href="/founder" className="hover:text-ivory">Founder &amp; Leadership</Link></li>
              <li><Link href="/about" className="hover:text-ivory">About LuxevaCare</Link></li>
              <li><Link href="/journal" className="hover:text-ivory">Design Journal</Link></li>
              <li><Link href="/contact" className="hover:text-ivory">Contact & Consultation</Link></li>
              <li><Link href="/client-portal" className="hover:text-ivory">Client Portal</Link></li>
              <li><Link href="/privacy" className="hover:text-ivory">Privacy & Data Rights</Link></li>
            </ul>
          </div>

          {/* Bengaluru Contact */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-bronze-light">
              Bengaluru Studio
            </p>
            <div className="mt-6 space-y-3 text-sm text-ivory/75">
              <p className="leading-relaxed">{settings.address}</p>
              <p>
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="hover:text-ivory">
                  {settings.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${settings.email}`} className="hover:text-ivory">
                  {settings.email}
                </a>
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-5 text-[11px] uppercase tracking-[0.2em] text-ivory/60">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ivory"
                >
                  Instagram <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
              {settings.linkedin_url && (
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ivory"
                >
                  LinkedIn <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ivory"
                >
                  Facebook <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-ivory/45 md:flex-row md:items-center">
          <p>
            © {new Date().getFullYear()} {footer.copyright}
          </p>
          <p className="max-w-xl text-ivory/40">{footer.serviceAreas}</p>
        </div>
      </div>
    </footer>
  );
}
