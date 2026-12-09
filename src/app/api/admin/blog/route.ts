import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { deleteBlogPost, listBlogPosts, recordAuditLog, upsertBlogPost } from "@/lib/db";
import { getClientIp, sanitizeSlug, sanitizeText } from "@/lib/security";

export async function GET() {
  const admin = await requireAdminUser("blog");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const posts = await listBlogPosts(false);
  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  const admin = await requireAdminUser("blog");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const title = sanitizeText(body.title, 200);
    if (!title) return NextResponse.json({ error: "Article title is required" }, { status: 400 });
    const slug = sanitizeSlug(body.slug || title);

    const post = await upsertBlogPost({
      ...body,
      title,
      slug,
      excerpt: sanitizeText(body.excerpt || "", 500),
      category: sanitizeText(body.category || "Architecture & Design", 80),
      author_name: sanitizeText(body.author_name || admin.full_name, 120),
    });

    await recordAuditLog({
      actor_id: admin.id,
      actor_email: admin.email,
      action: body.id ? "UPDATE_BLOG_POST" : "CREATE_BLOG_POST",
      resource_type: "blog_post",
      resource_id: post.id,
      details: { slug: post.slug, status: post.status },
      ip_address: getClientIp(request),
    });

    revalidatePath("/journal");
    revalidatePath(`/journal/${post.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ error: "Unable to save article (ensure slug is unique)." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdminUser("blog");
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing post id" }, { status: 400 });

  await deleteBlogPost(id);
  await recordAuditLog({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "DELETE_BLOG_POST",
    resource_type: "blog_post",
    resource_id: id,
    ip_address: getClientIp(request),
  });

  revalidatePath("/journal");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ ok: true });
}
