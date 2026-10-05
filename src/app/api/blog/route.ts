import { NextResponse } from "next/server";
import { BLOG_POSTS } from "@/lib/static-data";

// GET /api/blog — published blog posts (static data)
export async function GET() {
  return NextResponse.json({ posts: BLOG_POSTS });
}
