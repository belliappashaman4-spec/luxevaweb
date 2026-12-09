import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock } from "lucide-react";
import { listBlogPosts } from "@/lib/db";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/journal", {
    title: "Design Journal | Architecture, Materials & Home Interiors | LuxevaCare",
    description:
      "Read LuxevaCare's editorial essays on natural interior materials, modular kitchen design, architectural lighting, and planning home interiors in Bengaluru.",
    image: "/images/philosophy-materials.jpg",
  });
}

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allPosts = await listBlogPosts(true);
  const categories = Array.from(new Set(allPosts.map((p) => p.category)));
  const posts =
    category && category !== "All"
      ? allPosts.filter((p) => p.category === category)
      : allPosts;

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Design Journal", url: "/journal" },
  ]);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <div className="bg-ivory pb-28 pt-32 md:pt-40">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Design Journal" }]} />
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">Design Journal</p>
              <h1 className="font-editorial mt-4 text-[clamp(2.5rem,5.2vw,4.8rem)] font-light leading-[1.05]">
                Essays on materiality, light, and architectural living.
              </h1>
            </div>
            <div className="lg:col-span-4">
              <p className="text-[15px] leading-relaxed text-muted">
                Perspectives from our Bengaluru design desk covering natural finishes, kitchen
                ergonomics, bespoke joinery, and thoughtful project preparation.
              </p>
            </div>
          </div>

          {/* Category Filter Links */}
          <div className="mt-12 flex flex-wrap gap-3 border-y border-charcoal/12 py-5">
            <Link
              href="/journal"
              className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                !category || category === "All"
                  ? "bg-charcoal text-ivory"
                  : "border border-charcoal/15 text-charcoal/75 hover:border-bronze"
              }`}
            >
              All Essays
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/journal?category=${encodeURIComponent(cat)}`}
                className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  category === cat
                    ? "bg-charcoal text-ivory"
                    : "border border-charcoal/15 text-charcoal/75 hover:border-bronze"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>

          {/* Featured First Article + Editorial Grid */}
          {posts.length === 0 ? (
            <p className="py-20 text-center text-sm text-muted">
              No published articles in this category yet.
            </p>
          ) : (
            <div className="mt-14 space-y-16">
              {posts[0] && (
                <Link
                  href={`/journal/${posts[0].slug}`}
                  data-cursor="READ"
                  className="group grid items-center gap-10 border-b border-charcoal/12 pb-16 lg:grid-cols-12"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-warm lg:col-span-7">
                    <Image
                      src={posts[0].featured_image}
                      alt={posts[0].featured_image_alt || posts[0].title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      priority
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-bronze">
                      <span>{posts[0].category}</span>
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Clock className="h-3 w-3" /> {posts[0].reading_time_minutes} min read
                      </span>
                    </div>
                    <h2 className="font-editorial mt-4 text-3xl font-light leading-tight transition-colors group-hover:text-bronze md:text-4xl">
                      {posts[0].title}
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-muted">{posts[0].excerpt}</p>
                    <p className="mt-6 text-xs text-muted">
                      By {posts[0].author_name} · {posts[0].author_role}
                    </p>
                  </div>
                </Link>
              )}

              <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
                {posts.slice(1).map((post) => (
                  <Link
                    key={post.id}
                    href={`/journal/${post.slug}`}
                    data-cursor="READ"
                    className="group flex flex-col border-b border-charcoal/12 pb-8"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
                      <Image
                        src={post.featured_image}
                        alt={post.featured_image_alt || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-5 flex items-center justify-between text-[10px] uppercase tracking-[0.2em]">
                      <span className="text-bronze">{post.category}</span>
                      <span className="text-muted">{post.reading_time_minutes} min read</span>
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <h3 className="font-editorial text-2xl font-light leading-snug group-hover:text-bronze">
                        {post.title}
                      </h3>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted group-hover:text-bronze" />
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                      {post.excerpt}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
