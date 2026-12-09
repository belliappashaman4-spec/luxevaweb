import type { MetadataRoute } from "next";
import { listBlogPosts, listProjects, listServices } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts] = await Promise.all([
    listServices(true),
    listProjects({ onlyPublished: true }),
    listBlogPosts(true),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/founder`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/services`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/projects`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/cost-calculator`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/journal`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/privacy`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = services
    .filter((s) => s.robots_index)
    .map((s) => ({
      url: `${SITE_URL}/services/${s.slug}`,
      lastModified: new Date(s.updated_at || Date.now()),
      changeFrequency: "monthly",
      priority: 0.85,
    }));

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((p) => p.robots_index)
    .map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: new Date(p.updated_at || Date.now()),
      changeFrequency: "monthly",
      priority: 0.85,
    }));

  const postRoutes: MetadataRoute.Sitemap = posts
    .filter((b) => b.robots_index)
    .map((b) => ({
      url: `${SITE_URL}/journal/${b.slug}`,
      lastModified: new Date(b.updated_at || Date.now()),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes, ...postRoutes];
}
