import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Clock, Share2 } from "lucide-react";
import { getBlogPostBySlug, getSiteSettings, listBlogPosts } from "@/lib/db";
import { absoluteUrl, buildArticleJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageTransition } from "@/components/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };

  const title = post.seo_title || `${post.title} | LuxevaCare Journal`;
  const description = post.seo_description || post.excerpt;
  const canonical = post.canonical_url || absoluteUrl(`/journal/${post.slug}`);
  const ogImg = absoluteUrl(post.og_image || post.featured_image);

  return {
    title,
    description,
    alternates: { canonical },
    robots: post.robots_index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      publishedTime: post.published_at || post.created_at,
      authors: [post.author_name],
      images: [{ url: ogImg, alt: post.featured_image_alt || post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings, allPosts] = await Promise.all([
    getBlogPostBySlug(slug),
    getSiteSettings(),
    listBlogPosts(true),
  ]);

  if (!post) notFound();

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const articleUrl = absoluteUrl(`/journal/${post.slug}`);
  const articleLd = buildArticleJsonLd(post, settings);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Design Journal", url: "/journal" },
    { name: post.title, url: `/journal/${post.slug}` },
  ]);

  // Clean structured markdown-like paragraph/heading rendering (safe, zero raw HTML injection)
  const blocks = post.content.split(/\n\n+/).filter(Boolean);

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <article className="bg-ivory pb-28 pt-32 md:pt-40">
        <div className="mx-auto max-w-[1040px] px-6 md:px-12">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Design Journal", href: "/journal" },
              { label: post.category },
            ]}
          />

          <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[0.2em] text-bronze">
            <span>{post.category}</span>
            <span className="text-muted">·</span>
            <span className="inline-flex items-center gap-1 text-muted">
              <Clock className="h-3.5 w-3.5" /> {post.reading_time_minutes} min read
            </span>
            {post.published_at && (
              <>
                <span className="text-muted">·</span>
                <time dateTime={post.published_at} className="text-muted">
                  {new Date(post.published_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
              </>
            )}
          </div>

          <h1 className="font-editorial mt-5 text-[clamp(2.3rem,4.6vw,4.2rem)] font-light leading-[1.08]">
            {post.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-muted">{post.excerpt}</p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-charcoal/12 py-5 text-xs">
            <div>
              <p className="font-medium text-charcoal">{post.author_name}</p>
              <p className="text-muted">{post.author_role}</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-muted">
              <Share2 className="h-3.5 w-3.5 text-bronze" />
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-charcoal"
              >
                LinkedIn
              </a>
              <span>·</span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${articleUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-charcoal"
              >
                WhatsApp
              </a>
              <span>·</span>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(articleUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-charcoal"
              >
                X
              </a>
            </div>
          </div>

          <div className="relative mt-10 aspect-[16/9] overflow-hidden bg-stone-warm">
            <Image
              src={post.featured_image}
              alt={post.featured_image_alt || post.title}
              fill
              priority
              sizes="(max-width: 1040px) 100vw, 960px"
              className="object-cover"
            />
          </div>

          {/* Editorial Essay Body */}
          <div className="mx-auto mt-14 max-w-[740px] space-y-7">
            {blocks.map((block, i) => {
              if (block.startsWith("## ")) {
                return (
                  <h2
                    key={i}
                    className="font-editorial pt-4 text-3xl font-light text-charcoal"
                  >
                    {block.replace(/^##\s+/, "")}
                  </h2>
                );
              }
              if (block.startsWith("### ")) {
                return (
                  <h3 key={i} className="font-editorial pt-2 text-2xl font-light text-charcoal">
                    {block.replace(/^###\s+/, "")}
                  </h3>
                );
              }
              return (
                <p key={i} className="text-[16px] leading-[1.9] text-charcoal/85">
                  {block}
                </p>
              );
            })}
          </div>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section className="mx-auto mt-24 max-w-[1440px] border-t border-charcoal/12 px-6 pt-16 md:px-12">
            <p className="eyebrow">Further Reading</p>
            <h2 className="font-editorial mt-2 text-3xl font-light">Related Essays</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/journal/${rel.slug}`}
                  className="group border-b border-charcoal/12 pb-6"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
                    <Image
                      src={rel.featured_image}
                      alt={rel.featured_image_alt || rel.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-bronze">
                    {rel.category}
                  </p>
                  <h3 className="font-editorial mt-2 text-2xl font-light group-hover:text-bronze">
                    {rel.title}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PageTransition>
  );
}
