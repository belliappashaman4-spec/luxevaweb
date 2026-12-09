import type { Metadata } from "next";
import { getSeoPage, getSiteSettings } from "./db";
import type { BlogPost, ProjectItem, ServiceItem, SiteSettings } from "./types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://luxevacare.com").replace(/\/$/, "");

export function absoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE_URL;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;
}

export async function buildPageMetadata(
  path: string,
  fallback: { title: string; description: string; image?: string }
): Promise<Metadata> {
  const [seo, settings] = await Promise.all([getSeoPage(path), getSiteSettings()]);
  const title = seo?.seo_title || fallback.title;
  const description = seo?.meta_description || fallback.description;
  const canonical = seo?.canonical_url || absoluteUrl(path);
  const ogImage = absoluteUrl(seo?.og_image || fallback.image || "/images/hero-living.jpg");
  const robotsIndex = seo?.robots_index ?? true;

  return {
    title,
    description,
    alternates: { canonical },
    robots: robotsIndex ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: settings.brand_name,
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, width: 1200, height: 630, alt: seo?.image_alt || title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    verification: settings.gsc_verification
      ? { google: settings.gsc_verification }
      : undefined,
  };
}

export function buildOrganizationJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness", "HomeAndConstructionBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: settings.brand_name,
    url: SITE_URL,
    logo: absoluteUrl(settings.logo_url),
    image: absoluteUrl("/images/hero-living.jpg"),
    description:
      "LuxevaCare is a luxury interior design and turnkey execution studio in Bengaluru crafting residential interiors, bespoke modular kitchens, wardrobes, and refined commercial workspaces.",
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: settings.city,
      addressRegion: settings.state,
      postalCode: settings.postal_code,
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "City",
      name: "Bengaluru",
    },
    sameAs: [settings.instagram_url, settings.facebook_url, settings.linkedin_url, settings.pinterest_url].filter(
      Boolean
    ),
  };
}

export function buildWebSiteJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: settings.brand_name,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

export function buildServiceJsonLd(service: ServiceItem, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary || service.description,
    serviceType: service.category,
    provider: {
      "@type": "LocalBusiness",
      name: settings.brand_name,
      url: SITE_URL,
      telephone: settings.phone,
    },
    areaServed: {
      "@type": "City",
      name: settings.city || "Bengaluru",
    },
    image: {
      "@type": "ImageObject",
      url: absoluteUrl(service.hero_image),
      caption: service.image_alt || service.name,
    },
    url: absoluteUrl(`/services/${service.slug}`),
  };
}

export function buildProjectJsonLd(project: ProjectItem, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary || project.description,
    creator: {
      "@type": "Organization",
      name: settings.brand_name,
      url: SITE_URL,
    },
    image: {
      "@type": "ImageObject",
      url: absoluteUrl(project.cover_image),
      caption: project.cover_image_alt || project.title,
    },
    url: absoluteUrl(`/projects/${project.slug}`),
    locationCreated: project.location,
  };
}

export function buildArticleJsonLd(post: BlogPost, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: {
      "@type": "ImageObject",
      url: absoluteUrl(post.featured_image),
      caption: post.featured_image_alt || post.title,
    },
    author: {
      "@type": "Person",
      name: post.author_name,
    },
    publisher: {
      "@type": "Organization",
      name: settings.brand_name,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(settings.logo_url),
      },
    },
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at,
    mainEntityOfPage: absoluteUrl(`/journal/${post.slug}`),
  };
}
