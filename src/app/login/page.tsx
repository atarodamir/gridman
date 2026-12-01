"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Gem, KeyRound, RotateCcw, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { faNum } from "@/lib/format";

const OTP_LENGTH = 5;

function toEnDigits(v: string): string {
  return v
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/\D/g, "");
}

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const submitPhone = () => {
    const normalized = toEnDigits(phone);
    if (!/^09\d{9}$/.test(normalized)) {
      toast.error("شماره موبایل معتبر نیست", { description: "شماره باید با ۰۹ شروع شود و ۱۱ رقم باشد." });
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setStep("otp");
      toast.success("کد تأیید ارسال شد", {
        description: `کد ۵ رقمی به شماره ${faNum(normalized)} پیامک شد.`,
      });
    }, 700);
  };

  const submitOtp = () => {
    const code = otp.join("");
    if (code.length < OTP_LENGTH) {
      toast.error("کد تأیید کامل نیست", { description: "همه پنج رقم کد را وارد کن." });
      return;
    }
    toast.success(mode === "login" ? "خوش برگشتی" : "ثبت‌نام کامل شد", {
      description: "به گالری سنگ آرا خوش آمدی.",
    });
  };

  const resetFlow = () => {
    setStep("phone");
    setOtp(Array(OTP_LENGTH).fill(""));
    setPhone("");
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = toEnDigits(value).slice(-1);
    if (!digit && value !== "") return;
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, key: string) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden emerald-surface grain">
      {/* لبه‌های تزئینی */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-gold/20" />
      <div className="pointer-events-none absolute -left-16 top-1/3 h-56 w-56 rounded-full border border-cream/10" />
      <div className="pointer-events-none absolute -bottom-28 right-1/4 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(200,162,94,0.12),transparent_65%)] blur-xl" />

      <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-center px-4 py-12 lg:px-6 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <div className="rounded-[2rem] border border-border/60 bg-card p-7 stone-shadow sm:p-9">
            <div className="flex flex-col items-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-gold shadow-lg">
                <Gem className="h-8 w-8" />
              </span>
              <h1 className="mt-5 text-[22px] font-black text-foreground">به سنگ آرا خوش آمدی</h1>
              <p className="mt-2 text-[13px] leading-6 text-muted-foreground">
                {step === "otp"
                  ? "برای تکمیل ورود، کد پیامک‌شده را وارد کن."
                  : "با شماره موبایل وارد شو یا حساب جدید بساز."}
              </p>
            </div>

            {step === "phone" ? (
              <Tabs
                value={mode}
                onValueChange={(v) => setMode(v === "signup" ? "signup" : "login")}
                className="mt-6"
              >
                <TabsList className="mx-auto grid h-11 w-full max-w-xs grid-cols-2 rounded-full bg-cream-deep p-1">
                  <TabsTrigger
                    value="login"
                    className="rounded-full text-[13px] font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow"
                  >
                    ورود
                  </TabsTrigger>
                  <TabsTrigger
                    value="signup"
                    className="rounded-full text-[13px] font-bold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow"
                  >
                    ثبت‌نام
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="mt-5">
                  <p className="mb-3 text-[12.5px] leading-6 text-muted-foreground">
                    اگر قبلاً از گالری خرید کرده‌ای، با همین شماره وارد شو.
                  </p>
                </TabsContent>
                <TabsContent value="signup" className="mt-5">
                  <p className="mb-3 text-[12.5px] leading-6 text-muted-foreground">
                    حساب جدید بساز و از تخفیف‌های اعضا و شناسنامه سنگ‌ها بهره‌مند شو.
                  </p>
                </TabsContent>

                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <Smartphone className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="tel"
                      dir="ltr"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(toEnDigits(e.target.value).slice(0, 11))}
                      onKeyDown={(e) => e.key === "Enter" && submitPhone()}
                      placeholder="09xxxxxxxxx"
                      aria-label="شماره موبایل"
                      className="h-12 rounded-2xl border-border/60 bg-background/60 pl-4 pr-10 text-left font-num text-[15px] tracking-wider"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={submitPhone}
                    disabled={loading}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-[14px] font-extrabold text-primary-foreground shadow-lg transition-all hover:shadow-xl disabled:opacity-60"
                  >
                    {loading ? (
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                    ) : (
                      <>
                        ادامه
                        <ArrowLeft className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-gold" />
                    شماره تو فقط برای ورود استفاده می‌شود.
                  </p>
                </div>
              </Tabs>
            ) : (
              <div className="mt-6 flex flex-col items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-[#8a6d3a]">
                  <KeyRound className="h-5 w-5" />
                </span>

                <div dir="ltr" className="flex flex-row-reverse items-center justify-center gap-2.5">
                  {otp.map((digit, i) => (
                    <Input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e.key)}
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      aria-label={`رقم ${faNum(i + 1)} کد تأیید`}
                      maxLength={1}
                      className="h-13 w-12 rounded-2xl border-border/60 bg-background/60 text-center font-num text-xl font-extrabold"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={submitOtp}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-[14px] font-extrabold text-primary-foreground shadow-lg transition-all hover:shadow-xl"
                >
                  تأیید و ورود
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center justify-between gap-3 text-[12px]">
                  <button
                    type="button"
                    onClick={() => {
                      toast.info("کد تأیید دوباره ارسال شد", { description: `شماره ${faNum(phone)}` });
                    }}
                    className="flex items-center gap-1.5 font-bold text-[#8a6d3a] transition-colors hover:text-gold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    ارسال دوباره کد
                  </button>
                  <button
                    type="button"
                    onClick={resetFlow}
                    className="font-bold text-muted-foreground transition-colors hover:text-primary"
                  >
                    تغییر شماره
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-5 text-center text-[12px] text-cream/60">
            با ورود، قوانین و سیاست حریم خصوصی سنگ آرا را می‌پذیری.{" "}
            <Link href="/" className="font-bold text-gold hover:underline">
              بازگشت به فروشگاه
            </Link>
          </p>
        </motion.div>
      </div>

      <Toaster position="top-center" richColors />
    </div>
  );
}
