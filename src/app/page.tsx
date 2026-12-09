import type { Metadata } from "next";
import { getSiteContent, getSiteSettings, listProjects, listServices } from "@/lib/db";
import { buildPageMetadata } from "@/lib/seo";
import { HomeShowcase } from "@/components/HomeShowcase";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/", {
    title: "LuxevaCare | Luxury Interior Designers in Bangalore & Turnkey Home Interiors",
    description:
      "LuxevaCare is a Bengaluru interior design and turnkey execution studio crafting calm residential interiors, modular kitchens, wardrobes, and refined offices.",
    image: "/images/hero-living.jpg",
  });
}

export default async function HomePage() {
  const [content, settings, projects, services] = await Promise.all([
    getSiteContent(),
    getSiteSettings(),
    listProjects({ onlyPublished: true, featuredOnly: true }),
    listServices(true),
  ]);

  return (
    <HomeShowcase
      content={content}
      settings={settings}
      projects={projects}
      services={services}
    />
  );
}
