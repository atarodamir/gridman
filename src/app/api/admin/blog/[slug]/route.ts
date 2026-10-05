import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().min(2).optional(),
  excerpt: z.string().min(5).optional(),
  content: z.string().min(10).optional(),
  cover: z.string().optional().nullable(),
  author: z.string().min(2).optional(),
  authorBio: z.string().optional().nullable(),
  publishedAt: z.string().optional().nullable(),
  published: z.boolean().optional(),
  tags: z.string().optional().nullable(),
  readMinutes: z.number().int().min(1).optional(),
});

type Ctx = { params: Promise<{ slug: string }> };

// PUT /api/admin/blog/[slug] — update a blog post
export const PUT = requireAdmin<Ctx>(async (req: NextRequest, ctx: Ctx) => {
  try {
    const { slug } = await ctx.params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid-input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await db.blogPost.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }

    const { publishedAt, ...rest } = parsed.data;
    const data: Record<string, unknown> = { ...rest };
    if (publishedAt !== undefined) {
      data.publishedAt = publishedAt ? new Date(publishedAt) : null;
    }

    const post = await db.blogPost.update({ where: { slug }, data });
    return NextResponse.json({ post });
  } catch (err) {
    console.error("[admin/blog PUT]", err);
    const message = err instanceof Error ? err.message : "update-failed";
    return NextResponse.json({ error: "update-failed", message }, { status: 500 });
  }
});

// DELETE /api/admin/blog/[slug] — delete a blog post
export const DELETE = requireAdmin<Ctx>(async (_req: NextRequest, ctx: Ctx) => {
  try {
    const { slug } = await ctx.params;
    const existing = await db.blogPost.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "not-found" }, { status: 404 });
    }
    await db.blogPost.delete({ where: { slug } });
    return NextResponse.json({ ok: true, slug });
  } catch (err) {
    console.error("[admin/blog DELETE]", err);
    const message = err instanceof Error ? err.message : "delete-failed";
    return NextResponse.json({ error: "delete-failed", message }, { status: 500 });
  }
});
