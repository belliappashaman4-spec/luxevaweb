import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { getSiteContent, getSiteSettings, listServices } from "@/lib/db";
import { buildOrganizationJsonLd, buildWebSiteJsonLd, SITE_URL } from "@/lib/seo";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { ArchitecturalCursor } from "@/components/ArchitecturalCursor";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AiConciergeWidget } from "@/components/AiConciergeWidget";
import { BookConsultationModal } from "@/components/BookConsultationModal";
import { DigitalProspectusModal } from "@/components/DigitalProspectus";
import { MobileActionBar } from "@/components/MobileActionBar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${settings.brand_name} | Luxury Interior Designers in Bangalore`,
      template: `%s | ${settings.brand_name}`,
    },
    description:
      "LuxevaCare is a Bengaluru interior design and turnkey execution studio creating calm architectural residences, modular kitchens, wardrobes, and executive workspaces.",
    icons: {
      icon: settings.favicon_url || "/images/luxevacare-logo.png",
      apple: settings.favicon_url || "/images/luxevacare-logo.png",
    },
    verification: settings.gsc_verification ? { google: settings.gsc_verification } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, content, services] = await Promise.all([
    getSiteSettings(),
    getSiteContent(),
    listServices(true),
  ]);

  const gaId = settings.ga_measurement_id || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
  const orgJsonLd = buildOrganizationJsonLd(settings);
  const webJsonLd = buildWebSiteJsonLd(settings);

  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-charcoal antialiased">
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="luxevacare-ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webJsonLd) }}
        />

        <SmoothScrollProvider>
          <ArchitecturalCursor />
          <SiteHeader settings={settings} navItems={content.navigation.items} />
          <main>{children}</main>
          <SiteFooter settings={settings} footer={content.footer} services={services} />
          <AiConciergeWidget brandName={settings.brand_name} phone={settings.phone} />
          <MobileActionBar
            phone={settings.phone}
            whatsappNumber={settings.whatsapp_number}
          />
          <BookConsultationModal
            phone={settings.phone}
            whatsappNumber={settings.whatsapp_number}
            address={settings.address}
          />
          <DigitalProspectusModal whatsappNumber={settings.whatsapp_number} />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
