import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";
import { InteriorCostCalculator } from "@/components/InteriorCostCalculator";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/cost-calculator", {
    title: "Home Interior Cost Calculator Bangalore | LuxevaCare",
    description:
      "Calculate instant 2 BHK, 3 BHK, 4 BHK, Villa & Modular Kitchen interior costs in Bengaluru with LuxevaCare's transparent BOQ estimator, 0% EMI options, and 10-year warranty.",
  });
}

export default async function CostCalculatorPage() {
  const settings = await getSiteSettings();
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Interior Cost Estimator", url: "/cost-calculator" },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <div className="bg-ivory pb-36 pt-28 md:pt-40 lg:pb-28">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cost Estimator" }]} />
          <InteriorCostCalculator
            whatsappNumber={settings.whatsapp_number}
            phone={settings.phone}
          />
        </div>
      </div>
    </PageTransition>
  );
}
