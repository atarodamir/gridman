import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const blogSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2),
  excerpt: z.string().min(5),
  content: z.string().min(10), // markdown
  cover: z.string().optional().nullable(),
  author: z.string().min(2),
  authorBio: z.string().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
  published: z.boolean().default(true),
  tags: z.string().optional().nullable(), // JSON-encoded array
  readMinutes: z.number().int().min(1).default(5),
});

// POST /api/admin/blog — create a new blog post
export const POST = requireAdmin(async (req: NextRequest) => {
  try {
    const body = await req.json();
    const parsed = blogSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { publishedAt, ...rest } = parsed.data;
    const data = {
      ...rest,
      cover: parsed.data.cover ?? null,
      authorBio: parsed.data.authorBio ?? null,
      tags: parsed.data.tags ?? null,
      publishedAt:
        publishedAt !== null && publishedAt !== undefined
          ? new Date(publishedAt)
          : parsed.data.published
            ? new Date()
            : null,
    };

    const post = await db.blogPost.create({ data });
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("[admin/blog POST]", err);
    const message = err instanceof Error ? err.message : "create-failed";
    return NextResponse.json({ error: "create-failed", message }, { status: 500 });
  }
});

// GET /api/admin/blog — list all posts including drafts
export const GET = requireAdmin(async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);
    const take = Number(searchParams.get("take") ?? 50);
    const posts = await db.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      take: Math.min(take, 200),
    });
    return NextResponse.json({ posts });
  } catch (err) {
    console.error("[admin/blog GET]", err);
    return NextResponse.json({ error: "list-failed" }, { status: 500 });
  }
});
