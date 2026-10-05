import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/asr — speech-to-text, accepts audio (wav/mp3/ogg)
// Body: multipart form data with `audio` file
// Returns: { text: string }
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("audio");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "audio file required" }, { status: 400 });
    }
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: "file too large (max 25MB)" }, { status: 413 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(new Uint8Array(arrayBuffer)).toString("base64");
    const mimeType = file.type || "audio/wav";
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const zai = await ZAI.create();
    const response = await zai.audio.transcriptions.create({
      file: dataUrl,
    });

    // SDK returns { text: string } per ASR skill docs
    const text = (response as { text?: string }).text?.trim() ?? "";
    if (!text) {
      return NextResponse.json(
        { error: "no-speech-detected" },
        { status: 422 }
      );
    }
    return NextResponse.json({ text });
  } catch (e) {
    console.error("[/api/asr] error:", e);
    return NextResponse.json(
      { error: "asr-failed", message: e instanceof Error ? e.message : "unknown" },
      { status: 500 }
    );
  }
}
