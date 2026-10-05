"use client";

import * as React from "react";
import { Volume2, Loader2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  text: string;
  label?: string;
}

// TTS button — fetches /api/tts, plays the returned WAV via an <audio> element
export function TtsButton({ text, label = "گوش دادن" }: Props) {
  const [loading, setLoading] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = React.useRef<string | null>(null);

  const cleanup = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlaying(false);
  };

  React.useEffect(() => cleanup, []);

  const play = async () => {
    if (playing) {
      cleanup();
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("tts-failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      blobUrlRef.current = url;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = cleanup;
      audio.onpause = () => setPlaying(false);
      await audio.play();
      setPlaying(true);
      toast.success("در حال پخش صدا...");
    } catch {
      toast.error("خطا در تولید صدا");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={play}
      disabled={loading || !text}
      className="gap-1.5"
      aria-label={label}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : playing ? (
        <Square className="size-4" />
      ) : (
        <Volume2 className="size-4" />
      )}
      {playing ? "توقف" : label}
    </Button>
  );
}
