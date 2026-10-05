import { NextRequest, NextResponse } from "next/server";
import { BLOG_POSTS } from "@/lib/static-data";

// GET /api/blog/[slug] — single blog post (static data)
export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) {
    return NextResponse.json({ error: "not-found" }, { status: 404 });
  }
  return NextResponse.json({ post });
}
