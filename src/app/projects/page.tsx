import type { Metadata } from "next";
import { listProjects } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";
import { PortfolioExplorer } from "@/components/PortfolioExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/projects", {
    title: "Interior Design Portfolio & Projects in Bangalore | LuxevaCare",
    description:
      "Browse LuxevaCare's curated interior design portfolio in Bengaluru—residential sanctuaries, bespoke modular kitchens, master suites, renovations, and executive offices.",
    image: "/images/project-dining.jpg",
  });
}

export default async function ProjectsPage() {
  const projects = await listProjects({ onlyPublished: true });
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Projects", url: "/projects" },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="bg-ivory pb-28 pt-32 md:pt-40">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
          <div className="mb-14 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">Portfolio Archive</p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5.2vw,4.8rem)] font-light leading-[1.05]">
                Architectural interiors & spatial studies.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15px] leading-relaxed text-muted">
                Selected residential and commercial studies illustrating LuxevaCare’s approach to
                natural stone, warm timber joinery, and quiet daylight.
              </p>
            </div>
          </div>

          <PortfolioExplorer projects={projects} />
        </div>
      </div>
    </PageTransition>
  );
}
