import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/tts — text-to-speech, returns WAV audio buffer
// Body: { text: string, voice?: string, speed?: number }
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text: string;
      voice?: string;
      speed?: number;
    };
    const text = (body.text ?? "").trim();
    if (!text) {
      return NextResponse.json({ error: "text required" }, { status: 400 });
    }
    // Truncate to API limit (1024 chars) — TTS skill note
    const truncated = text.slice(0, 1000);

    const zai = await ZAI.create();
    const response = await zai.audio.tts.create({
      input: truncated,
      voice: body.voice ?? "tongtong",
      speed: body.speed ?? 1.0,
      response_format: "wav",
      stream: false,
    });

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(new Uint8Array(arrayBuffer));

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": String(buffer.length),
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (e) {
    console.error("[/api/tts] error:", e);
    return NextResponse.json(
      { error: "tts-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
