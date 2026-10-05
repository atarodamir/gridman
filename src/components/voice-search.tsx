"use client";

import * as React from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  onTranscript: (text: string) => void;
}

// Voice search button — records audio via MediaRecorder, sends to /api/asr,
// returns transcript which is passed to onTranscript (parent uses it in search)
export function VoiceSearch({ onTranscript }: Props) {
  const [recording, setRecording] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        setLoading(true);
        try {
          const fd = new FormData();
          fd.append("audio", blob, "voice.webm");
          const res = await fetch("/api/asr", { method: "POST", body: fd });
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "asr-failed");
          }
          const data = await res.json();
          const text = data.text?.trim();
          if (text) {
            onTranscript(text);
            toast.success("صوت تبدیل شد", { description: text });
          } else {
            toast.warning("صوتی شناسایی نشد");
          }
        } catch {
          toast.error("خطا در تبدیل صوت به متن");
        } finally {
          setLoading(false);
        }
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
      toast.info("در حال ضبط... برای توقف دوباره کلیک کنید");
      // Auto-stop after 8 seconds
      setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          stop();
        }
      }, 8000);
    } catch {
      toast.error("دسترسی به میکروفون داده نشد");
    }
  };

  const stop = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const toggle = () => (recording ? stop() : start());

  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      onClick={toggle}
      disabled={loading}
      aria-label={recording ? "توقف ضبط" : "جستجوی صوتی"}
      className="size-9 shrink-0 rounded-full text-primary"
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" />
      ) : recording ? (
        <span className="relative flex size-4">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-rose-500 opacity-75" />
          <MicOff className="relative size-4 text-rose-500" />
        </span>
      ) : (
        <Mic className="size-4" />
      )}
    </Button>
  );
}
