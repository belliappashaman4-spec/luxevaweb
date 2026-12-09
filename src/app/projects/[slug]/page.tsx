import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProjectBySlug, getSiteSettings, listProjects } from "@/lib/db";
import { absoluteUrl, buildBreadcrumbJsonLd, buildProjectJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { PageTransition, ParallaxImage } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  const title = project.seo_title || `${project.title} | LuxevaCare Portfolio`;
  const description = project.seo_description || project.summary;
  const canonical = project.canonical_url || absoluteUrl(`/projects/${project.slug}`);
  const ogImg = absoluteUrl(project.og_image || project.cover_image);

  return {
    title,
    description,
    alternates: { canonical },
    robots: project.robots_index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: ogImg, alt: project.cover_image_alt || project.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, settings, allProjects] = await Promise.all([
    getProjectBySlug(slug),
    getSiteSettings(),
    listProjects({ onlyPublished: true }),
  ]);

  if (!project) notFound();

  const related = allProjects.filter((p) => p.slug !== project.slug).slice(0, 3);
  const isPortraitGallery =
    project.gallery_images.length > 0 &&
    project.gallery_images.every(
      (item) =>
        item.url.includes("/indiranagar-living/") ||
        item.url.includes("/koramangala-kitchen/") ||
        item.url.includes("/whitefield-master/")
    );
  const projectLd = buildProjectJsonLd(project, settings);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Projects", url: "/projects" },
    { name: project.title, url: `/projects/${project.slug}` },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <article className="bg-ivory pb-28 pt-32 md:pt-40">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Projects", href: "/projects" },
              { label: project.title },
            ]}
          />

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">
                {project.category} · {project.project_type}
              </p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5.2vw,4.8rem)] font-light leading-[1.05]">
                {project.title}
              </h1>
              {project.subtitle && (
                <p className="mt-3 text-sm tracking-wide text-muted">{project.subtitle}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-charcoal/12 pt-5 text-xs lg:col-span-4 lg:border-t-0 lg:pt-0">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-bronze">
                  Location
                </span>
                <span className="mt-1 block text-charcoal">{project.location}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-bronze">
                  Scale
                </span>
                <span className="mt-1 block text-charcoal">{project.area_sqft || "Bespoke"}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-bronze">
                  Typology
                </span>
                <span className="mt-1 block text-charcoal">{project.project_type}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-bronze">
                  Year
                </span>
                <span className="mt-1 block text-charcoal">{project.year || "2026"}</span>
              </div>
            </div>
          </div>

          {/* Hero Photograph */}
          <div className="mt-14">
            <ParallaxImage
              src={project.cover_image}
              alt={project.cover_image_alt || project.title}
              aspectClass={isPortraitGallery ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[16/9]"}
              sizes="100vw"
              priority
            />
          </div>

          {/* Narrative, Design Concept & Materials */}
          <div className="mt-20 grid gap-16 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div>
                <p className="eyebrow">Project Narrative</p>
                <p className="mt-4 text-[16px] leading-[1.85] text-charcoal/90">
                  {project.summary}
                </p>
                <p className="mt-5 text-[15px] leading-[1.85] text-muted">{project.description}</p>
              </div>

              {project.design_concept && (
                <div className="border-t border-charcoal/12 pt-8">
                  <p className="eyebrow">Design Concept</p>
                  <p className="font-editorial mt-3 text-2xl font-light leading-relaxed text-charcoal md:text-3xl">
                    {project.design_concept}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="border border-charcoal/12 bg-ivory-deep p-8 md:p-10">
                <p className="eyebrow">Material Specification</p>
                <h2 className="font-editorial mt-3 text-2xl font-light">Materials & Finishes</h2>
                <ul className="mt-6 divide-y divide-charcoal/10">
                  {project.materials_finishes.map((mat, i) => (
                    <li
                      key={mat}
                      className="flex items-baseline gap-4 py-3.5 text-sm text-charcoal/85"
                    >
                      <span className="text-[10px] tracking-[0.2em] text-bronze">
                        0{i + 1}
                      </span>
                      <span>{mat}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 pt-4">
                  <Link
                    href={`/contact?service=${encodeURIComponent(project.project_type)}`}
                    className="flex w-full items-center justify-center gap-3 bg-charcoal px-6 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
                  >
                    Commission a Similar Space
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Before & After Transformation (if supplied) */}
          {project.before_image && project.after_image && (
            <section className="mt-24 border-t border-charcoal/12 pt-16">
              <div className="mb-8 max-w-2xl">
                <p className="eyebrow">Architectural Transformation</p>
                <h2 className="font-editorial mt-3 text-3xl font-light md:text-4xl">
                  Before & After Study
                </h2>
              </div>
              <BeforeAfterSlider
                beforeImage={project.before_image}
                afterImage={project.after_image}
              />
            </section>
          )}

          {/* Editorial Project Gallery */}
          {project.gallery_images.length > 0 && (
            <section className="mt-24 border-t border-charcoal/12 pt-16">
              <p className="eyebrow">Photography</p>
              <h2 className="font-editorial mt-3 text-3xl font-light md:text-4xl">
                Project Gallery
              </h2>
              <div
                className={
                  isPortraitGallery
                    ? project.gallery_images.length === 4
                      ? "mt-10 grid gap-8 sm:grid-cols-2"
                      : "mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                    : "mt-10 grid gap-10 md:grid-cols-2"
                }
              >
                {project.gallery_images.map((item, idx) => (
                  <figure
                    key={idx}
                    className={!isPortraitGallery && idx === 0 ? "md:col-span-2" : ""}
                  >
                    <div
                      className={`relative overflow-hidden bg-stone-warm ${
                        isPortraitGallery
                          ? "aspect-[4/5]"
                          : idx === 0
                          ? "aspect-[16/9]"
                          : "aspect-[4/3]"
                      }`}
                    >
                      <Image
                        src={item.url}
                        alt={item.alt || `${project.title} view ${idx + 1}`}
                        fill
                        quality={95}
                        sizes={
                          isPortraitGallery
                            ? project.gallery_images.length === 4
                              ? "(max-width: 640px) 100vw, 50vw"
                              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            : idx === 0
                            ? "100vw"
                            : "50vw"
                        }
                        className="object-cover"
                      />
                    </div>
                    {item.caption && (
                      <figcaption className="mt-3 text-xs leading-relaxed tracking-wide text-muted">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* Related Projects */}
          {related.length > 0 && (
            <section className="mt-24 border-t border-charcoal/12 pt-16">
              <div className="mb-10 flex items-end justify-between">
                <div>
                  <p className="eyebrow">Continue Exploring</p>
                  <h2 className="font-editorial mt-2 text-3xl font-light">Related Projects</h2>
                </div>
                <Link
                  href="/projects"
                  className="text-[11px] uppercase tracking-[0.2em] text-muted hover:text-charcoal"
                >
                  All Projects →
                </Link>
              </div>
              <div className="grid gap-8 md:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/projects/${rel.slug}`}
                    data-cursor="VIEW"
                    className="group"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
                      <Image
                        src={rel.cover_image}
                        alt={rel.cover_image_alt || rel.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-bronze">
                          {rel.location}
                        </span>
                        <h3 className="font-editorial mt-1 text-2xl font-light group-hover:text-bronze">
                          {rel.title}
                        </h3>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-bronze" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </PageTransition>
  );
}
