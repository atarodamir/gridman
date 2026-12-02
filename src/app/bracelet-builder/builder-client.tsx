"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Copy, Gem, Hand, Redo2, RotateCcw, Save, Search, ShoppingBag,
  Undo2, X, Check, CircleDashed, Wand2, ChevronDown, PlayCircle, Camera,
} from "lucide-react";
import { toast } from "sonner";
import { BraceletRenderer, BeadPreview, Bead, DesignConfig } from "@/components/shared/bracelet-renderer";
import { useCart } from "@/lib/stores";
import { faNum } from "@/lib/format";
import { cn } from "@/lib/utils";

type BeadRow = Bead & { sizeDb: number; grade: number; kind: string };

const THREADS = [
  { name: "مشکی", value: "#1c1c1e" },
  { name: "سرمه‌ای", value: "#1e3a5f" },
  { name: "قهوه‌ای چرم", value: "#6b4a28" },
  { name: "سبز جنگلی", value: "#334e46" },
  { name: "زرشکی", value: "#7d2235" },
  { name: "کرم", value: "#d8cdb4" },
  { name: "سفید", value: "#f0ede4" },
];

const TYPES = [
  { value: "bracelet", label: "دستبند" },
  { value: "necklace", label: "گردنبند" },
  { value: "rosary", label: "تسبیح" },
] as const;

const STYLES = [
  { value: "single", label: "ساده" },
  { value: "double", label: "دو ردیفه" },
  { value: "leather", label: "بافت چرم" },
] as const;

const CLASPS = [
  { value: "none", label: "بدون قفل بافت", delta: 0 },
  { value: "simple", label: "قفل ساده", delta: 25000 },
  { value: "beaded", label: "قفل مهره‌ای", delta: 35000 },
  { value: "double", label: "قفل دوجداره", delta: 40000 },
];

/** خواص کوتاه هر سنگ برای زیرنویس کارت مهره‌ها */
const BEAD_PROPS: [RegExp, string][] = [
  [/آمیتیست/, "آرامش، تمرکز"],
  [/آمازونیت/, "تعادل، صداقت"],
  [/اونتورین/, "خوش‌شانسی، فراوانی"],
  [/رزکوارتز/, "آرامش، بخشش"],
  [/سیترین/, "انگیزه، ثروت"],
  [/چشم ببر/, "شجاعت، تمرکز"],
  [/یشم/, "آرامش، خوش‌یمنی"],
  [/لاجورد/, "آگاهی، بیان"],
  [/آبسیدین/, "محافظت، زمین‌گیری"],
  [/اوناکیت/, "تعادل عاطفی"],
  [/تورمالین صورتی/, "عشق، لطافت"],
  [/تورمالین مشکی/, "دفع انرژی منفی"],
  [/تورمالین چند رنگ/, "تعادل چاکراها"],
  [/جاسپر/, "ثبات، حمایت"],
  [/سان استون/, "شادی، درخشش"],
  [/سلنایت/, "پاک‌سازی، آرامش"],
  [/سودالیت/, "منطق، تمرکز"],
  [/عقیق بوتسوانا/, "ثبات، آرامش"],
  [/عقیق خزه/, "رشد، سلامتی"],
  [/عقیق مشکی/, "قدرت، حفاظت"],
  [/فلوریت/, "تمرکز، نظم ذهنی"],
  [/لابرادوریت/, "شهود، دگرگونی"],
  [/لاروکیت/, "آرامش ذهن"],
  [/مون استون/, "شهود، انرژی نو"],
  [/اپال طبیعی/, "خلاقیت، امید"],
  [/کلسیت/, "انرژی، یادگیری"],
  [/چری کوارتز|کوارتز توت فرنگی/, "عشق، شادی"],
  [/کوارتز شفاف/, "انرژی، تعادل"],
  [/پیریت/, "فراوانی، اعتماد"],
  [/رودونیت/, "شفقت، بخشش"],
  [/کارنلین/, "شجاعت، انگیزه"],
  [/اپالیت/, "شروع نو"],
  [/گارنت/, "پرشور، امنیت"],
  [/یاقوت/, "شکوه، انرژی"],
  [/فیروزه/, "بخت، شفا"],
  [/مرجان/, "آرامش، شجاعت"],
  [/کهربا/, "گرمای زندگی"],
  [/زبرجد/, "امید، رستاخیز"],
];

function beadProps(name: string): string | null {
  for (const [re, p] of BEAD_PROPS) if (re.test(name)) return p;
  return null;
}

/** نام دستهٔ سنگ از روی نام کامل مهره */
function baseStone(name: string): string {
  const cleaned = name
    .replace(/\s*\d+\s*میل.*/, "")
    .replace(/\s*درجه\s*\S*$/, "")
    .trim();
  return cleaned || name;
}

function gradeLabel(g: number): string {
  return ["", "درجه ۱", "درجه ۲", "درجه ۳", "درجه ۴"][g] ?? `درجه ${g}`;
}

export function BraceletBuilder() {
  const [beadsDb, setBeadsDb] = useState<BeadRow[]>([]);
  const [type, setType] = useState<DesignConfig["type"]>("bracelet");
  const [style, setStyle] = useState<DesignConfig["style"]>("single");
  const [clasp, setClasp] = useState<string>("simple");
  const [thread, setThread] = useState(THREADS[3].value);
  const [beads, setBeads] = useState<Bead[]>([]);
  const [history, setHistory] = useState<Bead[][]>([]);
  const [future, setFuture] = useState<Bead[][]>([]);
  const [sizeFilter, setSizeFilter] = useState<8 | 6 | 0>(8);
  const [kindFilter, setKindFilter] = useState<"all" | "stone" | "accessory">("all");
  const [stoneCat, setStoneCat] = useState<string>("همه");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedBead, setSelectedBead] = useState<BeadRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [shareCode, setShareCode] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [modelPhoto, setModelPhoto] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const cart = useCart();

  /* load beads + share/sample params */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/beads");
        const data = await res.json();
        const rows: BeadRow[] = (data.beads ?? []).map((b: BeadRow) => ({
          id: b.id, name: b.name, size: b.size, sizeDb: b.size, grade: b.grade,
          kind: b.kind, price: b.price, color: b.color, color2: b.color2,
        }));
        setBeadsDb(rows);
        if (rows.length) setSelectedBead(rows[0]);
      } catch {
        /* noop */
      }

      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const sample = params.get("sample");
      if (code) {
        const res = await fetch(`/api/designs/${code}`);
        if (res.ok) {
          const { design } = await res.json();
          applyConfig(JSON.parse(design.config));
          toast.success("طراحی به‌اشتراک‌گذاشته بارگذاری شد");
        }
      } else if (sample) {
        const res = await fetch(`/api/products?sample=1&limit=60`);
        const data2 = await res.json();
        const s = (data2.products ?? []).find((x: { slug: string }) => x.slug === sample);
        if (s?.designConfig) {
          applyConfig(JSON.parse(s.designConfig));
          toast.success(`ترکیب «${s.title}» روی بوم چیده شد؛ سفارشی‌اش کن!`);
        }
      }
    })();
  }, []);

  const applyConfig = (cfg: DesignConfig) => {
    setType(cfg.type ?? "bracelet");
    setStyle(cfg.style ?? "single");
    setThread(cfg.thread ?? THREADS[3].value);
    setClasp(cfg.clasp ?? "simple");
    setBeads(cfg.beads ?? []);
    setHistory([]);
    setFuture([]);
  };

  const config: DesignConfig = useMemo(
    () => ({ type, style, thread, beads, clasp }),
    [type, style, thread, beads, clasp]
  );

  /* pricing & stats */
  const claspDelta = useMemo(
    () => CLASPS.find((c) => c.value === clasp)?.delta ?? 0,
    [clasp]
  );
  const total = useMemo(() => beads.reduce((s, b) => s + b.price, 0), [beads]);
  const grandTotal = total + claspDelta + (style === "leather" ? 85000 : 0);
  const beadStats = useMemo(() => {
    const n8 = beads.filter((b) => b.size === 8).length;
    const n6 = beads.filter((b) => b.size === 6).length;
    const n4 = beads.filter((b) => b.size === 4).length;
    return { count: beads.length, mm: n8 * 8 + n6 * 6 + n4 * 4 };
  }, [beads]);
  const cm = useMemo(() => beadStats.mm / 10, [beadStats]);

  const pushHistory = useCallback((prev: Bead[]) => {
    setHistory((h) => [...h.slice(-40), prev]);
    setFuture([]);
  }, []);

  const addBead = useCallback(
    (b: BeadRow) => {
      pushHistory(beads);
      setBeads((prev) => {
        const cap = type === "necklace" ? 30 : type === "rosary" ? 45 : 26;
        if (prev.length >= cap) {
          toast.error(`حداکثر ${faNum(cap)} مهره مجاز است`);
          return prev;
        }
        return [
          ...prev,
          { id: `${b.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: b.name, size: b.size, color: b.color, color2: b.color2, price: b.price },
        ];
      });
    },
    [beads, pushHistory, type]
  );

  const removeAt = useCallback(
    (index: number) => {
      pushHistory(beads);
      setBeads((prev) => prev.filter((_, i) => i !== index));
    },
    [beads, pushHistory]
  );

  const undo = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setFuture((f) => [beads, ...f]);
    setHistory((h) => h.slice(0, -1));
    setBeads(prev);
  };
  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setHistory((h) => [...h, beads]);
    setFuture((f) => f.slice(1));
    setBeads(next);
  };
  const clearAll = () => {
    if (!beads.length) return;
    pushHistory(beads);
    setBeads([]);
  };
  const autoFill = () => {
    if (!beadsDb.length) return;
    const pool = beadsDb.filter((b) => b.kind === "stone" && b.size === 8 && b.grade === 1);
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const theme = pick();
    const others = pool.filter((p) => p.id !== theme.id);
    const arr: Bead[] = [];
    for (let i = 0; i < 18; i++) {
      const src = Math.random() < 0.65 ? theme : others[Math.floor(Math.random() * others.length)];
      arr.push({ id: `auto-${i}-${Math.random().toString(36).slice(2, 6)}`, name: src.name, size: src.size, color: src.color, color2: src.color2, price: src.price });
    }
    pushHistory(beads);
    setBeads(arr);
    toast.success("چیدمان خودکار انجام شد؛ اگر دوست داشتی مهره‌ها را جابه‌جا کن");
  };

  /* save & share */
  const saveShare = async () => {
    if (!beads.length) {
      toast.error("اول چند مهره روی بوم بچین");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: JSON.stringify(config), totalPrice: grandTotal }),
      });
      if (res.ok) {
        const { code } = await res.json();
        setShareCode(code);
        const url = `${window.location.origin}/bracelet-builder?code=${code}`;
        if (navigator.share) {
          navigator.share({ title: "طراحی دستبند من در سنگ‌آرا", url }).catch(() => {});
        }
        await navigator.clipboard.writeText(url).catch(() => {});
        toast.success("لینک طراحی کپی شد!", { description: url });
      } else {
        toast.error("ذخیره ناموفق بود");
      }
    } finally {
      setSaving(false);
    }
  };

  const addToCart = () => {
    if (!beads.length) {
      toast.error("بوم طراحی خالی است");
      return;
    }
    if (cm > 0 && (cm < 13 || cm > 26)) {
      toast.info("سایز چیدمان کمی نامتعارف است؛ راهنمای سایز مچ را ببین", {
        description: `سایز فعلی: ${cm.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} سانت`,
      });
    }
    cart.addCustom({
      title: `زیورآلات اختصاصی (${TYPES.find((t) => t.value === type)?.label} · ${faNum(beadStats.count)} مهره)`,
      price: grandTotal,
      config: JSON.stringify(config),
    });
    toast.success("طراحی اختصاصی به سبد اضافه شد!", { description: "در کارگاه با دست بافته می‌شود" });
  };

  /* stone categories */
  const stoneCats = useMemo(() => {
    const set = new Map<string, string>();
    for (const b of beadsDb) {
      const base = baseStone(b.name);
      if (!set.has(base)) set.set(base, b.color);
    }
    return [...set.keys()];
  }, [beadsDb]);

  /* filter list */
  const filteredBeads = useMemo(() => {
    return beadsDb
      .filter((b) => (kindFilter === "all" ? true : b.kind === kindFilter))
      .filter((b) => (sizeFilter === 0 || b.kind === "accessory" ? true : b.size === sizeFilter))
      .filter((b) => (stoneCat === "همه" ? true : baseStone(b.name) === stoneCat))
      .filter((b) => (search.trim() ? b.name.includes(search.trim()) : true));
  }, [beadsDb, kindFilter, sizeFilter, stoneCat, search]);

  const onCanvasBeadClick = (index: number) => removeAt(index);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 lg:px-6">
      {/* header */}
      <div className="relative mb-6 overflow-hidden rounded-[2rem] emerald-surface grain px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-cream sm:text-2xl">
              بیلدر دستبند، گردنبند و تسبیح اختصاصی
            </h1>
            <p className="mt-1.5 text-[13px] text-cream/65">
              مهره‌ها را بچین، سایز و نخ را انتخاب کن؛ ما دقیقاً همین را با دست می‌بافیم.
            </p>
          </div>
          <Link href="#samples-builder" className="flex items-center gap-2 rounded-full border border-cream/25 px-4 py-2 text-[12px] font-bold text-cream transition-colors hover:border-gold hover:text-gold">
            <CircleDashed className="h-4 w-4" />
            نمونه‌کارهای ساخته‌شده ↓
          </Link>
        </div>
      </div>

      {/* options bar */}
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-3xl border border-border/60 bg-card p-3 stone-shadow">
        <div className="flex items-center gap-1 rounded-full bg-cream-deep p-1">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => { setType(t.value); pushHistory(beads); }}
              className={cn(
                "rounded-full px-4 py-2 text-[13px] font-extrabold transition-all",
                type === t.value ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="flex items-center gap-1">
          {STYLES.map((s) => (
            <button
              key={s.value}
              type="button"
              onClick={() => { setStyle(s.value); pushHistory(beads); }}
              className={cn(
                "rounded-full border px-3.5 py-2 text-[12px] font-bold transition-all",
                style === s.value ? "border-gold bg-gold/15 text-[#8a6d3a]" : "border-border text-muted-foreground hover:border-primary/40"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="h-6 w-px bg-border" />
        {/* thread picker */}
        <div className="group relative">
          <button type="button" className="flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-[12px] font-bold transition-colors hover:border-primary/40">
            <span className="h-4 w-4 rounded-full border border-border" style={{ background: thread }} />
            رنگ نخ
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <div className="invisible absolute right-0 top-full z-20 mt-1 rounded-2xl border border-border bg-card p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
            <div className="grid grid-cols-4 gap-1.5">
              {THREADS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  title={t.name}
                  onClick={() => { setThread(t.value); pushHistory(beads); }}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all",
                    thread === t.value ? "border-primary scale-110" : "border-border hover:scale-105"
                  )}
                  style={{ background: t.value }}
                >
                  {thread === t.value && <Check className="h-4 w-4 text-white drop-shadow" />}
                </button>
              ))}
            </div>
          </div>
        </div>
        {/* clasp picker */}
        <div className="group relative">
          <button type="button" className="flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-[12px] font-bold transition-colors hover:border-primary/40">
            قفل بافت
            <span className="text-muted-foreground">{CLASPS.find((c) => c.value === clasp)?.label}</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
          <div className="invisible absolute right-0 top-full z-20 mt-1 w-44 rounded-2xl border border-border bg-card p-1.5 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
            {CLASPS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => { setClasp(c.value); pushHistory(beads); }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-[12px] font-bold transition-colors",
                  clasp === c.value ? "bg-accent text-primary" : "text-muted-foreground hover:bg-accent/60"
                )}
              >
                {c.label}
                <span className="font-num text-[11px]">{c.delta > 0 ? `+${faNum(c.delta)}` : "—"}</span>
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setModelPhoto((v) => !v)}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-bold transition-colors",
            modelPhoto ? "border-gold bg-gold/15 text-[#8a6d3a]" : "border-border text-muted-foreground hover:border-primary/40 hover:text-primary"
          )}
        >
          <Camera className="h-4 w-4" />
          عکس مدل
        </button>
        <button
          type="button"
          onClick={() => setTutorialOpen(true)}
          className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <PlayCircle className="h-4 w-4" />
          پخش دوباره آموزش
        </button>
        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[12px] font-bold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Hand className="h-4 w-4" />
          راهنمای سایز مچ
        </button>
        <div className="ml-auto flex items-center gap-1.5">
          <button type="button" onClick={undo} disabled={!history.length} aria-label="واگرد" className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent disabled:opacity-30">
            <Undo2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={redo} disabled={!future.length} aria-label="ازنو" className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition-colors hover:bg-accent disabled:opacity-30">
            <Redo2 className="h-4 w-4" />
          </button>
          <button type="button" onClick={clearAll} disabled={!beads.length} className="flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-[12px] font-bold transition-colors hover:border-destructive/50 hover:text-destructive disabled:opacity-30">
            <RotateCcw className="h-4 w-4" />
            پاک کردن همه
          </button>
          <button
            type="button"
            onClick={autoFill}
            className="flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 text-[12px] font-extrabold text-primary transition-colors hover:bg-gold/20"
          >
            <Wand2 className="h-4 w-4" />
            چیدمان خودکار
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* canvas + palette */}
        <div className="flex min-w-0 flex-col gap-5">
          {/* canvas */}
          <div
            ref={canvasRef}
            className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-border/60 bg-[radial-gradient(circle_at_50%_40%,#ffffff,transparent_70%)] bg-card p-8 stone-shadow"
          >
            {modelPhoto && (
              <Image
                src="/images/b-model-wrist.png"
                alt="مدل دستبند روی مچ"
                fill
                className="pointer-events-none object-cover opacity-30"
                sizes="(max-width: 1024px) 100vw, 700px"
              />
            )}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <BraceletRenderer
                config={config}
                width={330}
                interactive
                onBeadClick={onCanvasBeadClick}
                className="relative max-w-full"
              />
            </motion.div>
            {beads.length === 0 && (
              <div className="absolute bottom-8 flex flex-col items-center gap-2">
                <div className="relative rounded-2xl rounded-b-none bg-primary px-4 py-2.5 text-[12px] font-extrabold text-primary-foreground shadow-lg">
                  مهره اضافه کن
                  <span className="absolute -bottom-1.5 right-8 h-3 w-3 rotate-45 bg-primary" />
                </div>
                <p className="text-[11px] text-muted-foreground">از پالت پایین، مهره انتخاب کن و شروع کن</p>
              </div>
            )}
          </div>

          {/* palette */}
          <div className="rounded-[2rem] border border-border/60 bg-card p-4 stone-shadow">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative flex-1">
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-border py-2.5 text-[12px] font-bold text-muted-foreground transition-colors hover:border-primary/40 sm:w-auto sm:px-4"
                >
                  <Search className="h-4 w-4" />
                  جستجوی سنگ
                </button>
                <AnimatePresence>
                  {searchOpen && (
                    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 top-full z-30 mt-1 w-full">
                      <input
                        autoFocus
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="مثلاً آمیتیست…"
                        className="w-full rounded-full border border-primary/50 bg-card px-4 py-2.5 text-sm outline-none"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-cream-deep p-1">
                {([8, 6, 0] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSizeFilter(s)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition-all",
                      sizeFilter === s ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {s === 0 ? "همه" : `${faNum(s)} میل`}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 rounded-full bg-cream-deep p-1">
                {(["all", "stone", "accessory"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKindFilter(k)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition-all",
                      kindFilter === k ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {k === "all" ? "همه" : k === "stone" ? "سنگ" : "جانبی"}
                  </button>
                ))}
              </div>
            </div>

            {/* stone category chips */}
            <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
              {["همه", ...stoneCats].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setStoneCat(c)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-bold transition-all",
                    stoneCat === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="grid max-h-[300px] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-5 nice-scroll">
              {filteredBeads.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBead(b);
                    addBead(b);
                  }}
                  className={cn(
                    "group flex flex-col items-center gap-1 rounded-2xl border p-2.5 text-center transition-all hover:-translate-y-0.5",
                    selectedBead?.id === b.id ? "border-gold bg-gold/10" : "border-border/60 bg-card hover:border-gold/40"
                  )}
                >
                  <BeadPreview id={b.id} name={b.name} color={b.color} color2={b.color2} size={40} />
                  <span className="line-clamp-2 min-h-8 text-[10.5px] font-bold leading-4">{b.name}</span>
                  <span className="font-num text-[9.5px] text-muted-foreground">{faNum(b.size)}.۰۰ میل{b.kind === "stone" && ` · ${gradeLabel(b.grade)}`}</span>
                  {beadProps(b.name) && (
                    <span className="line-clamp-1 text-[9.5px] text-[#8a6d3a]">{beadProps(b.name)}</span>
                  )}
                  <span className="font-num text-[10px] font-extrabold text-primary">{b.price.toLocaleString("fa-IR")}</span>
                </button>
              ))}
              {filteredBeads.length === 0 && (
                <p className="col-span-full py-8 text-center text-[13px] text-muted-foreground">مهره‌ای پیدا نشد</p>
              )}
            </div>
          </div>
        </div>

        {/* summary */}
        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-[2rem] border border-border/60 bg-card p-5 stone-shadow">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-primary py-3 text-primary-foreground">
                <p className="text-[11px] opacity-80">قیمت</p>
                <p className="mt-1 font-num text-[13px] font-black">
                  {grandTotal > 0 ? grandTotal.toLocaleString("fa-IR") : "۰"}
                </p>
                <p className="text-[10px] opacity-80">تومان</p>
              </div>
              <div className="rounded-2xl bg-cream-deep/70 py-3">
                <p className="text-[11px] text-muted-foreground">سایز مچ</p>
                <p className="mt-1 font-num text-[15px] font-black text-foreground">
                  {cm > 0 ? cm.toLocaleString("fa-IR", { maximumFractionDigits: 1 }) : "—"}
                </p>
                <p className="text-[10px] text-muted-foreground">سانت</p>
              </div>
              <div className="rounded-2xl bg-cream-deep/70 py-3">
                <p className="text-[11px] text-muted-foreground">تعداد مهره</p>
                <p className="mt-1 font-num text-[15px] font-black text-foreground">{faNum(beadStats.count)}</p>
                <p className="text-[10px] text-muted-foreground">عدد</p>
              </div>
            </div>

            {(style === "leather" || claspDelta > 0) && (
              <div className="mt-3 flex flex-col gap-1.5 text-[11px] font-bold text-[#8a6d3a]">
                {style === "leather" && (
                  <p className="rounded-xl bg-gold/10 px-3 py-2">بافت چرم دستی: ۸۵٬۰۰۰ تومان</p>
                )}
                {claspDelta > 0 && (
                  <p className="rounded-xl bg-gold/10 px-3 py-2">
                    {CLASPS.find((c) => c.value === clasp)?.label}: {faNum(claspDelta)} تومان
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={saveShare}
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-full border border-border py-3 text-[13px] font-extrabold transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? "در حال ذخیره…" : "ذخیره و اشتراک"}
              </button>
              <button
                type="button"
                onClick={addToCart}
                className="flex items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-extrabold text-primary-foreground shadow-lg transition-all hover:bg-emerald-deep active:scale-[0.98]"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                افزودن به سبد خرید
              </button>
            </div>

            {shareCode && (
              <div className="mt-3 flex items-center gap-2 rounded-2xl bg-accent px-3 py-2.5">
                <span className="flex-1 truncate font-num text-[11px] font-bold text-primary" dir="ltr">
                  /bracelet-builder?code={shareCode}
                </span>
                <button
                  type="button"
                  aria-label="کپی لینک"
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/bracelet-builder?code=${shareCode}`);
                    toast.success("لینک کپی شد");
                  }}
                  className="rounded-full bg-primary p-1.5 text-primary-foreground"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-border/60 bg-card p-5 stone-shadow">
            <h3 className="text-sm font-extrabold">مهره‌های چیده‌شده</h3>
            <div className="nice-scroll mt-3 flex max-h-44 flex-col gap-1.5 overflow-y-auto">
              {beads.length === 0 && <p className="py-4 text-center text-[12px] text-muted-foreground">هنوز مهره‌ای نچیدی</p>}
              {beads.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => removeAt(i)}
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-right transition-colors hover:bg-accent"
                >
                  <span className="h-5 w-5 shrink-0 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, ${b.color}, ${b.color2})` }} />
                  <span className="flex-1 truncate text-[11.5px] font-bold">{b.name}</span>
                  <span className="font-num text-[11px] text-muted-foreground">{b.price.toLocaleString("fa-IR")}</span>
                  <X className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              ))}
            </div>
            <p className="mt-3 rounded-xl bg-cream-deep/60 px-3 py-2 text-[11px] leading-5 text-muted-foreground">
              ساخته‌شده در کارگاه سنگ‌آرا؛ با نخ مقاوم و گارانتی بازبافت رایگان
            </p>
          </div>
        </aside>
      </div>

      {/* wrist size guide dialog */}
      <AnimatePresence>
        {guideOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-emerald-deep/60 p-4 backdrop-blur-sm"
            onClick={() => setGuideOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-md rounded-[2rem] bg-card p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-extrabold">راهنمای سایز مچ</h3>
                <button type="button" aria-label="بستن" onClick={() => setGuideOpen(false)} className="rounded-full p-2 hover:bg-accent">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="flex flex-col gap-3 text-[13px] leading-7 text-muted-foreground">
                <li className="rounded-2xl bg-cream-deep/60 p-3.5">
                  ۱. یک نخ لطیف دور مچ دستت بپیچان (نه خیلی محکم، نه شل).
                </li>
                <li className="rounded-2xl bg-cream-deep/60 p-3.5">
                  ۲. طول نخ را با خط‌کش اندازه بگیر و <b className="text-foreground">۱ تا ۱.۵ سانت</b> اضافه کن؛ این سایز دستبند توست.
                </li>
                <li className="rounded-2xl bg-cream-deep/60 p-3.5">
                  ۳. در بیلدر، سایز «دور» را زیر قیمت ببین؛ اگر با سایز مچت فاصله داشت، تعداد یا سایز مهره‌ها را تغییر بده.
                </li>
                <li className="rounded-2xl border border-gold/40 bg-gold/10 p-3.5 text-[#8a6d3a]">
                  سایزهای مرجع: مچ ۱۵–۱۶ سانت ← دستبند ۱۷–۱۸ | مچ ۱۷–۱۸ ← دستبند ۱۹–۲۰ | مچ ۱۹–۲۰ ← دستبند ۲۱–۲۲
                </li>
              </ol>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* tutorial dialog */}
      <AnimatePresence>
        {tutorialOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-emerald-deep/60 p-4 backdrop-blur-sm"
            onClick={() => setTutorialOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-md rounded-[2rem] bg-card p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-extrabold">آموزش کار با بیلدر</h3>
                <button type="button" aria-label="بستن" onClick={() => setTutorialOpen(false)} className="rounded-full p-2 hover:bg-accent">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="flex flex-col gap-3 text-[13px] leading-7 text-muted-foreground">
                <li className="rounded-2xl bg-cream-deep/60 p-3.5">
                  ۱. نوع زیور (دستبند، گردنبند یا تسبیح) و حالت بافت را از نوار بالای بوم انتخاب کن.
                </li>
                <li className="rounded-2xl bg-cream-deep/60 p-3.5">
                  ۲. از پالت پایین، مهره‌ها را به ترتیب دلخواه روی بوم اضافه کن؛ کلیک روی هر مهرهٔ چیده‌شده آن را برمی‌دارد.
                </li>
                <li className="rounded-2xl bg-cream-deep/60 p-3.5">
                  ۳. رنگ نخ، قفل بافت و سایز را تنظیم کن؛ قیمت و سایز دور به‌صورت زنده به‌روز می‌شود.
                </li>
                <li className="rounded-2xl border border-gold/40 bg-gold/10 p-3.5 text-[#8a6d3a]">
                  ۴. در انتها «افزودن به سبد خرید» را بزن؛ ما دقیقاً همین چیدمان را در کارگاه می‌بافیم.
                </li>
              </ol>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
