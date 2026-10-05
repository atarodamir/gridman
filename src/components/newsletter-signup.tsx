"use client";

import * as React from "react";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { toFa } from "@/lib/format";
import { z } from "zod";

const emailSchema = z.string().email("ایمیل معتبر وارد کنید");

export function NewsletterSignup() {
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    // Simulate API call (real impl would POST to /api/newsletter)
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false);
    setDone(true);
    toast.success("عضویت شما ثبت شد!", {
      description: "هر هفته راهنمای خرید موبایل را ایمیل می‌کنیم.",
    });
  };

  if (done) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-4">
        <CheckCircle2 className="size-6 shrink-0 text-emerald-600" />
        <div className="text-sm">
          <div className="font-bold text-emerald-700 dark:text-emerald-400">
            عضویت شما ثبت شد!
          </div>
          <div className="text-muted-foreground">
            آخرین راهنماها و تخفیف‌ها به {email} ارسال می‌شود.
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Mail className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="email"
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ایمیل شما"
          className="h-11 rounded-full bg-background pr-9 text-right"
          aria-label="ایمیل"
          required
        />
      </div>
      <Button
        type="submit"
        size="lg"
        disabled={loading}
        className="h-11 rounded-full bg-primary px-6 text-primary-foreground"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            در حال ثبت...
          </>
        ) : (
          <>عضویت رایگان</>
        )}
      </Button>
    </form>
  );
}
