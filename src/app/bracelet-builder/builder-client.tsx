"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  PlainBraceletArt, BraceletArtwork, NecklaceArtwork, TasbihArtwork,
  beadById, braceletDisplayLenCm,
  type BuilderKind, type BuilderModel, type ClaspKind, type BraceletDesignSpec,
} from "@/components/shared/bracelet-renderer";
import { BRACELET_BASE_CIRCUMFERENCE_MM } from "@/components/shared/builder-geometry";
import type { ClaspEndBead } from "@/components/shared/builder-clasp";
import {
  BEADS, THREAD_COLORS, CLASPS, BRACELET_MODELS, LEATHER_COLORS,
  GALLERY_SAMPLES, OPTION_IMAGES, THREAD_HEAD_PRICE, DIMS,
  type BeadItem, type GallerySample, type SampleDesign,
} from "@/data/builder-data";
import { useCart } from "@/lib/stores";
import { faNum } from "@/lib/format";
import { cn } from "@/lib/utils";

/* ---------------------------------- انواع محلی ---------------------------------- */

interface PlacedItem { beadId: number }

const TYPE_LABELS: Record<BuilderKind, string> = { bracelet: "دستبند", necklace: "گردنبند", tasbih: "تسبیح" };
const MODEL_LABELS: Record<BuilderModel, string> = { plain: "ساده", two_row: "دو ردیفه", leather: "بافت چرم" };
const KIND_STYLE: Record<string, string> = { plain: "ساده", two_row: "دو ردیفه", leather: "بافت چرم", thread: "نخ", chain: "زنجیر", "33": "۳۳ دانه", metal: "سر فلزی" };

const MAX_BEADS = 60;

function toman(n: number): string {
  return `${n.toLocaleString("fa-IR")} تومان`;
}

function sampleBeadIds(d: SampleDesign): number[] {
  const ids: number[] = [];
  for (const item of d.beads) for (let q = 0; q < item.qty; q++) ids.push(item.beadId);
  return ids;
}

/* ---------------------------------- مودال‌ها ---------------------------------- */

function Modal({ open, onClose, title, children, wide }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-brand-dark/45 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className={cn(
              "relative w-full rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-brand/10 max-h-[85vh] overflow-y-auto nice-scroll",
              wide ? "max-w-3xl" : "max-w-md"
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-jade-ink">{title}</h3>
              <button
                type="button" onClick={onClose} aria-label="بستن"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
              >✕</button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* راهنمای سایز مچ */
function WristGuide({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (cm: number) => void }) {
  const [neck, setNeck] = React.useState(15.5);
  return (
    <Modal open={open} onClose={onClose} title="راهنمای سایز مچ">
      <div className="space-y-4 text-sm leading-7 text-jade-soft">
        <p>یک نخ نرم دور بلندترین جای مچ‌تون بپیچید، بدون فشار و بدون فاصله‌ی اضافی. طولش رو با خط‌کش اندازه بگیرید و همین‌جا وارد کنید:</p>
        <div className="rounded-2xl bg-mint p-4 ring-1 ring-brand/10">
          <label className="block text-xs font-semibold text-jade-ink">سایز مچ (سانتی‌متر)</label>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="range" min={12} max={22} step={0.5} value={neck}
              onChange={(e) => setNeck(parseFloat(e.target.value))}
              className="h-2 w-full accent-[#156563]" aria-label="سایز مچ به سانتی‌متر"
            />
            <span className="w-16 text-center text-lg font-extrabold text-brand-dark">{faNum(neck)}</span>
          </div>
        </div>
        <p className="text-xs">دستبند آماده بین {faNum(DIMS.shortBraceletCm)} تا {faNum(DIMS.longBraceletCm)} سانت کشش راحت داره؛ برای راحتی بیشتر سایز رو یک‌دهم سانت بیشتر بگیرید.</p>
        <button
          type="button"
          onClick={() => { onPick(neck); onClose(); }}
          className="w-full rounded-full bg-brand py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
        >اعمال سایز {faNum(neck)} سانت</button>
      </div>
    </Modal>
  );
}

/* انتخاب رنگ نخ — با عکس گروه‌ها مثل اصلی */
function ThreadPicker({ open, onClose, value, onPick }: {
  open: boolean; onClose: () => void;
  value: number; onPick: (id: number) => void;
}) {
  const groups = [
    { id: 1, name: "سبز", hex: THREAD_COLORS.find((c) => c.id === 1)?.hex },
    { id: 2, name: "خنثی", hex: THREAD_COLORS.find((c) => c.id === 2)?.hex },
    { id: 16, name: "مشکی", hex: THREAD_COLORS.find((c) => c.id === 16)?.hex },
    { id: 18, name: "آبی", hex: THREAD_COLORS.find((c) => c.id === 18)?.hex },
    { id: 22, name: "سفید", hex: THREAD_COLORS.find((c) => c.id === 22)?.hex },
  ];
  return (
    <Modal open={open} onClose={onClose} title="انتخاب رنگ نخ" wide>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="mb-3 text-xs font-semibold text-gray-500">رنگ‌های نخ موم‌یر</p>
          <div className="grid grid-cols-5 gap-2">
            {THREAD_COLORS.map((c) => (
              <button
                key={c.id} type="button" onClick={() => { onPick(c.id); onClose(); }}
                aria-label={`نخ ${c.name}`}
                className={cn(
                  "group flex flex-col items-center gap-1.5 rounded-2xl p-2 transition",
                  value === c.id ? "bg-brand/10 ring-2 ring-brand" : "hover:bg-gray-50"
                )}
              >
                <span className="h-9 w-9 rounded-full border border-black/15 shadow-inner" style={{ backgroundColor: c.hex }} />
                <span className="text-[10px] font-medium text-gray-600">{c.name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="hidden w-44 space-y-2 sm:block">
          <p className="text-xs font-semibold text-gray-500">عکس نمونه‌ی نخ</p>
          {groups.filter((g) => OPTION_IMAGES[`thread_group_${g.id}` as keyof typeof OPTION_IMAGES]).slice(0, 3).map((g) => (
            <div key={g.id} className="overflow-hidden rounded-xl ring-1 ring-black/5">
              <Image
                src={OPTION_IMAGES[`thread_group_${g.id}` as keyof typeof OPTION_IMAGES]}
                alt={`نخ ${g.name}`} width={176} height={120}
                className="h-24 w-full object-cover"
              />
              <p className="bg-white px-2 py-1 text-[10px] text-gray-500">{g.name}</p>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}

/* عکس قفل — مثل دکمه‌ی «عکس قفل» اصلی */
function ClaspPhoto({ open, onClose, clasp }: { open: boolean; onClose: () => void; clasp: ClaspKind }) {
  const img = OPTION_IMAGES[`clasp_${clasp}` as keyof typeof OPTION_IMAGES];
  return (
    <Modal open={open} onClose={onClose} title={`عکس قفل ${clasp === "knot" ? "بافت" : "طوطی"}`}>
      {img ? (
        <Image src={img} alt={`عکس قفل ${clasp === "knot" ? "بافت" : "طوطی"}`} width={520} height={520} className="mx-auto w-full max-w-sm rounded-2xl object-cover" />
      ) : (
        <p className="text-sm text-gray-500">عکسی برای این قفل موجود نیست.</p>
      )}
    </Modal>
  );
}

/* عکس مدل — عکس واقعی زیور روی مدل */
function PhotoModel({ open, onClose, kind, model }: { open: boolean; onClose: () => void; kind: BuilderKind; model: string }) {
  const imgKey =
    kind === "bracelet" ? (`bracelet_${model === "plain" ? "plain" : model}` as const)
    : kind === "necklace" ? ("necklace_thread" as const)
    : ("tasbih_33" as const);
  const img = OPTION_IMAGES[imgKey as keyof typeof OPTION_IMAGES];
  return (
    <Modal open={open} onClose={onClose} title="عکس مدل">
      {img ? (
        <Image src={img} alt="عکس مدل زیورآلات" width={520} height={520} className="mx-auto w-full max-w-sm rounded-2xl object-cover" />
      ) : (
        <p className="text-sm text-gray-500">عکسی برای این مدل موجود نیست.</p>
      )}
      <p className="mt-3 text-center text-xs text-gray-400">نمونه‌ی واقعی ساخت گالری سنگ آرا</p>
    </Modal>
  );
}

/* ذخیره و اشتراک‌گذاری */
function SaveShare({ open, onClose, link, code }: { open: boolean; onClose: () => void; link: string; code: string | null }) {
  return (
    <Modal open={open} onClose={onClose} title="ذخیره و اشتراک‌گذاری">
      {code ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-mint p-4 text-center ring-1 ring-brand/10">
            <p className="text-xs text-gray-500">کد طرح شما</p>
            <p className="mt-1 text-2xl font-black tracking-widest text-brand-dark" dir="ltr">{code}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-gray-50 p-1 ring-1 ring-black/5">
            <input readOnly value={link} dir="ltr" className="min-w-0 flex-1 bg-transparent px-3 text-xs text-gray-600 outline-none" aria-label="لینک طرح" />
            <button
              type="button"
              onClick={() => { navigator.clipboard?.writeText(link); toast.success("لینک طرح کپی شد"); }}
              className="flex-none rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-dark"
            >کپی لینک</button>
          </div>
          <p className="text-center text-xs leading-6 text-gray-400">با این لینک، طرحت رو برای دوستات یا ما بفرست تا همون رو برات بسازیم.</p>
        </div>
      ) : (
        <p className="text-sm text-gray-500">در حال ذخیره…</p>
      )}
    </Modal>
  );
}

/* مودال نمونه‌کار — طرح + عکس واقعی + افزودن به بیلدر */
function SampleModal({ sample, onClose, onOpenInBuilder }: {
  sample: GallerySample | null; onClose: () => void; onOpenInBuilder: (s: GallerySample) => void;
}) {
  return (
    <Modal open={!!sample} onClose={onClose} title={sample?.title ?? ""} wide>
      {sample && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-mint p-3">
            {sample.design && (
              <SampleArtwork design={sample.design} className="mx-auto h-56 w-full" />
            )}
            <p className="mt-1 text-center text-[10px] font-medium text-white">
              <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-md">طرح در زیورآلات‌ساز</span>
            </p>
          </div>
          {sample.realImage && (
            <div className="overflow-hidden rounded-2xl">
              <Image src={sample.realImage} alt={`نمونه‌ی واقعی ${sample.title}`} width={520} height={520} className="h-56 w-full object-cover" />
            </div>
          )}
          <div className="sm:col-span-2">
            {sample.caption && <p className="text-sm leading-7 text-jade-soft">{sample.caption}</p>}
            {sample.design && (
              <p className="mt-2 text-sm font-bold text-brand-dark">
                قیمت ساخت: {toman(sample.design.totalPrice)} · سایز مچ {faNum(Math.round((sample.design.wristMm / 10) * 10) / 10)} سانت
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {sample.design && (
                <button
                  type="button"
                  onClick={() => onOpenInBuilder(sample)}
                  className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
                >باز کردن در بیلدر</button>
              )}
              <button
                type="button" onClick={onClose}
                className="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:border-brand/40 hover:text-brand"
              >بستن</button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* رندر استاتیک یک SampleDesign — مسیر پیش‌نمایش اصلی (پایه ۱۲۰mm) */
function SampleArtwork({ design, className }: { design: SampleDesign; className?: string }) {
  const ids = sampleBeadIds(design);
  const hex =
    THREAD_COLORS.find((c) => c.name === design.threadHex)?.hex ??
    THREAD_COLORS.find((c) => c.hex.toLowerCase() === design.threadHex.toLowerCase())?.hex ??
    (/^#/.test(design.threadHex) ? design.threadHex : "");
  return (
    <PlainBraceletArt
      beadIds={ids}
      threadHex={hex}
      clasp={design.clasp === "lobster" ? "lobster" : "knot"}
      baseLenMm={BRACELET_BASE_CIRCUMFERENCE_MM}
      className={className}
    />
  );
}

/* ---------------------------------- تور آموزش ---------------------------------- */

const TOUR_STEPS = [
  { target: "types settings", text: "اول نوع زیور (دستبند، گردنبند، تسبیح) و مدل رو انتخاب کن." },
  { target: "summary", text: "قیمت، سایز مچ و تعداد مهره همین‌جا زنده محاسبه می‌شه." },
  { target: "canvas", text: "روی مهره‌ها کلیک کن تا به طرح اضافه بشن؛ با کلیک روی مهره‌ی بوم حذف می‌شه." },
  { target: "size-filter", text: "مهره‌ها رو بر اساس سایز ۶ یا ۸ میل فیلتر کن." },
  { target: "list", text: "از لیست سنگ‌ها، مهره‌ی دلخواهت رو پیدا کن و بساز!" },
  { target: "save", text: "طرحت رو ذخیره کن و لینکش رو به اشتراک بذار." },
  { target: "cart", text: "وقتی راضی بودی، به سبد خرید اضافه کن — ما با دست می‌سازیم." },
];

function Tour({ step, onNext, onSkip }: { step: number; onNext: () => void; onSkip: () => void }) {
  if (step >= TOUR_STEPS.length) return null;
  const s = TOUR_STEPS[step];
  return (
    <AnimatePresence>
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
        className="pointer-events-auto fixed bottom-24 left-1/2 z-[80] w-[min(92vw,340px)] -translate-x-1/2 rounded-2xl bg-brand-dark p-4 text-white shadow-2xl lg:bottom-16"
        role="status"
      >
        <div className="mb-1 flex items-center justify-between text-[10px] text-brand-light">
          <span>آموزش زیورآلات‌ساز</span>
          <span>{faNum(step + 1)} از {faNum(TOUR_STEPS.length)}</span>
        </div>
        <p className="text-[13px] leading-6">{s.text}</p>
        <div className="mt-3 flex items-center justify-between">
          <button type="button" onClick={onSkip} className="text-xs text-white/60 transition hover:text-white">رد شدن</button>
          <button
            type="button" onClick={onNext}
            className="rounded-full bg-brand-light px-4 py-1.5 text-xs font-bold text-brand-dark transition hover:bg-white"
          >{step === TOUR_STEPS.length - 1 ? "شروع ساخت!" : "بعدی"}</button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ---------------------------------- بیلدر اصلی ---------------------------------- */

export function BraceletBuilder() {
  const router = useRouter();
  const addCustom = useCart((s) => s.addCustom);

  const [kind, setKind] = React.useState<BuilderKind>("bracelet");
  const [model, setModel] = React.useState<BuilderModel>("plain");
  const [necklaceStyle, setNecklaceStyle] = React.useState<"thread" | "chain">("thread");
  const [clasp, setClasp] = React.useState<ClaspKind>("knot");
  const [headBeads, setHeadBeads] = React.useState<[BeadItem | null, BeadItem | null]>([null, null]);
  const [slotFocus, setSlotFocus] = React.useState<number | null>(null);
  const [slotWarn, setSlotWarn] = React.useState(false);
  const [claspOpen, setClaspOpen] = React.useState(false);
  const [claspPhotoOpen, setClaspPhotoOpen] = React.useState(false);
  const [threadId, setThreadId] = React.useState(16);
  const [leatherHex, setLeatherHex] = React.useState<string>(LEATHER_COLORS[0].hex);
  const [wristCm, setWristCm] = React.useState(16);

  const [placed, setPlaced] = React.useState<PlacedItem[]>([]);
  const [history, setHistory] = React.useState<PlacedItem[][]>([]);
  const [future, setFuture] = React.useState<PlacedItem[][]>([]);

  const [sizeFilter, setSizeFilter] = React.useState<8 | 6 | 0>(8);
  const [tab, setTab] = React.useState<"stone" | "extra">("stone");
  const [cat, setCat] = React.useState("همه");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const [threadOpen, setThreadOpen] = React.useState(false);
  const [wristOpen, setWristOpen] = React.useState(false);
  const [photoOpen, setPhotoOpen] = React.useState(false);
  const [saveOpen, setSaveOpen] = React.useState(false);
  const [savedCode, setSavedCode] = React.useState<string | null>(null);
  const [savedLink, setSavedLink] = React.useState("");
  const [sampleOpen, setSampleOpen] = React.useState<GallerySample | null>(null);
  const [tour, setTour] = React.useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const paletteRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const seen = window.localStorage.getItem("builder-tour-done");
    if (!seen) setTour(0);
  }, []);

  const threadHex = THREAD_COLORS.find((c) => c.id === threadId)?.hex ?? "#1d1d1f";
  const beadIds = placed.map((p) => p.beadId);
  const wristMm = Math.round(wristCm * 10);
  const isKnot = clasp === "knot";
  const headCount = isKnot ? headBeads.filter(Boolean).length : 0;
  const emptySlots = headBeads.flatMap((b, i) => (b ? [] : [i]));

  /* طول نمایشی — دقیقاً مثل اصلی: Σسایز مهره‌ها + ۱۵ فقط برای قفل بافت */
  const displayLenCm = React.useMemo(() => {
    const sizes = placed.map((p) => beadById(p.beadId)?.sizeMm ?? 8);
    if (kind === "bracelet") return braceletDisplayLenCm(sizes, clasp);
    if (kind === "necklace") return necklaceStyle === "chain" ? 45 : sizes.reduce((s, v) => s + v, 0) / 10;
    return sizes.length ? (sizes.reduce((s, v) => s + v, 0) + 60) / 10 : 16.7;
  }, [placed, kind, clasp, necklaceStyle]);

  /* محاسبه‌ی زنده: سایز مچ پیشنهادی (فقط برای سبد خرید) */
  const liveWristMm = React.useMemo(() => {
    const sum = beadIds.reduce((s, id) => s + (beadById(id)?.sizeMm ?? 0), 0);
    if (kind === "bracelet") return sum > 0 ? sum + (isKnot ? 15 : 0) : wristMm;
    if (kind === "necklace") return 450;
    return sum > 0 ? sum + 60 : 152;
  }, [beadIds, kind, wristMm, isKnot]);

  const total = React.useMemo(() => {
    let sum = beadIds.reduce((s, id) => s + (beadById(id)?.price ?? 0), 0);
    if (kind === "tasbih") {
      sum += THREAD_HEAD_PRICE;
      return sum;
    }
    /* قیمت قفل + مهره‌های سر قفل — دقیقاً مثل اصلی (nd) */
    if (kind === "bracelet" || (kind === "necklace" && necklaceStyle === "thread")) {
      const claspPrice = CLASPS.find((c) => c.kind === clasp)?.price ?? 0;
      sum += claspPrice;
      if (isKnot) sum += headBeads.reduce((s, b) => s + (b?.price ?? 0), 0);
    }
    if (kind === "bracelet" && model !== "plain") {
      sum += BRACELET_MODELS.find((m) => m.kind === model)?.weavePrice ?? 0;
    }
    if (kind === "necklace" && necklaceStyle === "chain") sum += 6000 * 45 + 150000; // زنجیر کابلی + قفل طوطی
    return sum;
  }, [beadIds, clasp, kind, model, necklaceStyle, isKnot, headBeads]);

  /* دسته‌بندی سنگ‌ها از روی کاتالوگ */
  const stoneCats = React.useMemo(() => {
    const counts = new Map<string, number>();
    BEADS.forEach((b) => counts.set(b.stone, (counts.get(b.stone) ?? 0) + 1));
    return ["همه", ...Array.from(counts.keys())];
  }, []);

  const filteredBeads = React.useMemo(() => {
    let list = BEADS;
    if (tab === "stone") {
      if (cat !== "همه") list = list.filter((b) => b.stone === cat);
    } else {
      list = list.filter((b) => b.properties.length === 0 || b.isMixed);
    }
    if (sizeFilter) list = list.filter((b) => Math.round(b.sizeMm) === sizeFilter);
    const q = search.trim();
    if (q) list = list.filter((b) => b.name.includes(q) || b.properties.some((p) => p.includes(q)) || b.stone.includes(q));
    return list;
  }, [tab, cat, sizeFilter, search]);

  /* ویرایش با تاریخچه */
  const push = (next: PlacedItem[]) => {
    setHistory((h) => [...h.slice(-40), placed]);
    setFuture([]);
    setPlaced(next);
  };
  /* افزودن مهره — اگر جای سر قفل فوکوس باشد، مهره به آنجا می‌رود (مثل اصلی) */
  const addBead = (b: BeadItem) => {
    if (slotFocus !== null && isKnot && kind === "bracelet") {
      setHeadBeads((prev) => {
        const next = [...prev] as [BeadItem | null, BeadItem | null];
        next[slotFocus] = b;
        return next;
      });
      const other = slotFocus === 0 ? 1 : 0;
      setSlotFocus(headBeads[other] ? null : other);
      setSlotWarn(false);
      return;
    }
    if (kind === "tasbih" && placed.length >= 33) { toast.info("تسبیح ۳۳ مهره داره"); return; }
    if (placed.length >= MAX_BEADS) { toast.info("حداکثر تعداد مهره‌ها"); return; }
    push([...placed, { beadId: b.id }]);
  };
  const removeAt = (i: number) => {
    const next = [...placed];
    next.splice(i, 1);
    push(next);
  };
  const undo = () => {
    if (!history.length) return;
    setFuture((f) => [placed, ...f]);
    setPlaced(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    setHistory((h) => [...h, placed]);
    setPlaced(future[0]);
    setFuture((f) => f.slice(1));
  };
  const clearAll = () => { if (placed.length) push([]); };

  /* انتخاب قفل — مثل اصلی: با رفتن به بافت، جای خالی بعدی هایلایت می‌شود */
  const pickClasp = (k: ClaspKind) => {
    setClasp(k);
    if (k === "knot") {
      const firstEmpty = headBeads.findIndex((b) => b === null);
      setSlotFocus(firstEmpty !== -1 ? firstEmpty : null);
    } else {
      setSlotFocus(null);
    }
    setSlotWarn(false);
  };

  const canvasHeads: [ClaspEndBead | null, ClaspEndBead | null] = isKnot
    ? headBeads.map((b) => (b ? { cover: b.image, sizeMm: b.sizeMm } : null)) as [ClaspEndBead | null, ClaspEndBead | null]
    : [null, null];

  const canvasSpec = {
    beadIds,
    threadHex,
    clasp: kind === "bracelet" ? clasp as ClaspKind : null,
    model,
    leatherHex,
    headBeads: canvasHeads,
    highlightSlot: slotFocus,
    missingSlots: slotWarn ? emptySlots : [],
    onSlotClick: kind === "bracelet" && isKnot
      ? (slot: number) => setSlotFocus((s) => (s === slot ? null : slot))
      : undefined,
    showDropHint: true,
    dropSizeMm: sizeFilter === 6 ? 6 : 8,
  };
  const claspName = CLASPS.find((c) => c.kind === clasp)?.name ?? "بافت";

  /* ذخیره و اشتراک */
  const saveDesign = async () => {
    if (!placed.length) { toast.info("اول چند مهره بچین"); return; }
    setSaveOpen(true); setSavedCode(null);
    try {
      const counts = new Map<number, number>();
      beadIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalPrice: total,
          config: JSON.stringify({
            kind, model: kind === "bracelet" ? model : necklaceStyle, threadId, clasp,
            leatherHex, wristCm,
            beads: Array.from(counts.entries()).map(([beadId, qty]) => ({ beadId, qty })),
          }),
        }),
      });
      const data = await res.json();
      if (data.code) {
        setSavedCode(data.code);
        const link = `${window.location.origin}/bracelet-builder?design=${data.code}`;
        setSavedLink(link);
      } else {
        toast.error("ذخیره نشد؛ دوباره تلاش کن");
        setSaveOpen(false);
      }
    } catch {
      toast.error("خطای شبکه در ذخیره‌ی طرح");
      setSaveOpen(false);
    }
  };

  /* افزودن به سبد — مثل اصلی: جای خالی سر قفل بافت با حلقه‌ی قرمز هشدار داده می‌شود */
  const addToCart = () => {
    if (!placed.length) { toast.info("اول چند مهره بچین"); return; }
    if (kind === "bracelet" && isKnot && emptySlots.length > 0) {
      setSlotWarn(true);
      toast.warning("دو جای خالی سر قفل بافت هنوز مهره ندارن");
    }
    addCustom({
      title: `${TYPE_LABELS[kind]} اختصاصی (${faNum(placed.length)} مهره)`,
      price: total,
      config: JSON.stringify({ kind, model, threadId, clasp, beads: beadIds, wristMm: liveWristMm }),
      image: OPTION_IMAGES[`bracelet_${model === "plain" ? "plain" : model}` as keyof typeof OPTION_IMAGES] ?? null,
    });
    toast.success("به سبد خرید اضافه شد", {
      action: { label: "مشاهده‌ی سبد", onClick: () => router.push("/cart") },
    });
  };

  /* باز کردن نمونه در بیلدر */
  const openSample = (s: GallerySample) => {
    if (!s.design) return;
    const d = s.design;
    setSampleOpen(null);
    setKind(d.kind === "necklace" ? "necklace" : d.kind === "tasbih" ? "tasbih" : "bracelet");
    setModel((d.style === "two_row" || d.style === "leather" ? d.style : "plain") as BuilderModel);
    setClasp(d.clasp === "lobster" ? "lobster" : "knot");
    const hexId = THREAD_COLORS.find((c) => c.name === d.threadHex || c.hex.toLowerCase() === d.threadHex.toLowerCase())?.id ?? 16;
    setThreadId(hexId);
    setWristCm(Math.max(12, Math.round((d.wristMm / 10) * 10) / 10));
    setHeadBeads([null, null]);
    setSlotFocus(null);
    setSlotWarn(false);
    setPlaced(sampleBeadIds(d).slice(0, MAX_BEADS).map((beadId) => ({ beadId })));
    setHistory([]); setFuture([]);
    toast.success(`طرح «${s.title}» در بیلدر باز شد`);
  };

  /* بارگذاری طرح اشتراکی از کوئری */
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("design");
    if (!code) return;
    (async () => {
      try {
        const res = await fetch(`/api/designs/${code}`);
        if (!res.ok) return;
        const data = await res.json();
        const cfg = JSON.parse(data.design.config ?? "{}");
        setKind(cfg.kind ?? "bracelet");
        if (cfg.model) setModel(cfg.model);
        setClasp(cfg.clasp === "lobster" ? "lobster" : "knot");
        if (cfg.threadId) setThreadId(cfg.threadId);
        if (cfg.wristCm) setWristCm(cfg.wristCm);
        setHeadBeads([null, null]);
        setSlotFocus(null);
        setPlaced(
          (cfg.beads ?? []).flatMap((b: { beadId: number; qty?: number }) =>
            Array.from({ length: b.qty ?? 1 }, () => ({ beadId: b.beadId }))
          )
        );
        toast.success("طرح اشتراکی بارگذاری شد");
      } catch { /* ignore */ }
    })();
  }, []);

  const BeadCard = ({ b }: { b: BeadItem }) => (
    <div className="relative">
      <button
        type="button"
        onClick={() => addBead(b)}
        title="برای افزودن کلیک کن"
        className="group h-full w-full overflow-hidden rounded-xl border border-black/5 bg-white p-1 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <span className="relative mx-auto block aspect-square w-full max-w-[40px] overflow-hidden rounded-full bg-brand-light/10">
          <Image src={b.image} alt={b.name} width={64} height={64} className="h-full w-full object-cover" draggable={false} />
        </span>
        <span className="mt-1.5 block space-y-0.5">
          <span className="line-clamp-2 block min-h-[26px] text-[10px] font-bold leading-[13px] text-gray-700">{b.name}</span>
          <span className="block text-[10px] text-gray-400" dir="ltr">{b.sizeMm.toFixed(2)}mm</span>
          {b.properties.length > 0 && (
            <span title={b.properties.join("، ")} className="line-clamp-1 block text-[10px] text-brand-dark/70">
              {b.properties.join("، ")}
            </span>
          )}
          <span className="block text-[10px] font-bold leading-[13px] text-brand-dark">{toman(b.price)}</span>
        </span>
      </button>
    </div>
  );

  /* ---------------------------------- رندر ---------------------------------- */

  return (
    <div className="snap-start snap-always px-3 py-1 sm:px-4">
    <div className="flex flex-col lg:h-[calc(100dvh-215px)] lg:min-h-[600px]">
      {/* هدر بیلدر */}
      <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h1 className="text-base font-bold text-gray-800 sm:text-lg">بیلدر دستبند، گردنبند و تسبیح اختصاصی</h1>
        <div className="flex items-center gap-3">
          <Link href="#builder-gallery" className="text-xs font-medium text-brand hover:underline">نمونه‌کارهای ساخته‌شده ↓</Link>
          <button
            type="button" onClick={() => setTour(0)}
            className="flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600 transition hover:border-brand/50 hover:text-brand"
          >
            <span aria-hidden className="flex h-4 w-4 items-center justify-center rounded-full bg-brand/10 text-[10px] font-bold text-brand">؟</span>
            آموزش
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5">
        {/* تولبار دسکتاپ */}
        <div className="hidden flex-col gap-1.5 lg:flex" data-tour="types settings">
          <div className="flex flex-nowrap items-center gap-2.5 rounded-2xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-brand/10">
            <div className="flex flex-none items-center gap-2">
              <div role="group" aria-label="نوع زیورآلات" className="flex flex-none gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                {(Object.keys(TYPE_LABELS) as BuilderKind[]).map((k) => (
                  <button
                    key={k} type="button" onClick={() => { setKind(k); if (k === "tasbih" || kind === "tasbih") { setPlaced([]); setHistory([]); setFuture([]); setHeadBeads([null, null]); setSlotFocus(null); } }}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3 py-1.5 transition",
                      kind === k ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500 hover:text-gray-800"
                    )}
                  >{TYPE_LABELS[k]}</button>
                ))}
              </div>
              {kind === "bracelet" ? (
                <div role="group" aria-label="مدل دستبند" className="flex flex-none gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                  {BRACELET_MODELS.map((m) => (
                    <button
                      key={m.kind} type="button" onClick={() => setModel(m.kind as BuilderModel)}
                      className={cn(
                        "whitespace-nowrap rounded-full px-3 py-1.5 transition",
                        model === m.kind ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500 hover:text-gray-800"
                      )}
                    >{m.name}</button>
                  ))}
                </div>
              ) : kind === "necklace" ? (
                <div role="group" aria-label="مدل گردنبند" className="flex flex-none gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                  {[["thread", "نخ"], ["chain", "زنجیر"]].map(([v, l]) => (
                    <button
                      key={v} type="button" onClick={() => setNecklaceStyle(v as "thread" | "chain")}
                      className={cn(
                        "whitespace-nowrap rounded-full px-3 py-1.5 transition",
                        necklaceStyle === v ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500 hover:text-gray-800"
                      )}
                    >{l}</button>
                  ))}
                </div>
              ) : (
                <div role="group" aria-label="سر تسبیح" className="flex flex-none gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                  {[["thread", "سر نخ"], ["metal", "سر فلزی"]].map(([v, l]) => (
                    <button
                      key={v} type="button"
                      className={cn(
                        "whitespace-nowrap rounded-full px-3 py-1.5 transition",
                        v === "thread" ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500 hover:text-gray-800"
                      )}
                    >{l}</button>
                  ))}
                </div>
              )}
            </div>
            <span aria-hidden className="h-6 w-px flex-none bg-gray-200" />
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <button
                type="button" onClick={() => setThreadOpen(true)}
                aria-label="انتخاب رنگ نخ" aria-haspopup="dialog"
                className="flex h-8 flex-none items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 text-xs text-gray-700 transition hover:border-brand/40 active:bg-gray-50"
              >
                <span className="text-gray-400">نخ</span>
                <span className="h-4 w-4 flex-none rounded-full border border-black/15" style={{ backgroundColor: threadHex }} />
                <span className="max-w-[6rem] truncate font-semibold text-brand-dark">
                  {THREAD_COLORS.find((c) => c.id === threadId)?.name}
                </span>
                <span aria-hidden className="text-[9px] text-gray-400">▾</span>
              </button>
              {kind === "bracelet" && model === "leather" && (
                <div role="group" aria-label="رنگ چرم" className="flex items-center gap-1.5">
                  {LEATHER_COLORS.map((l) => (
                    <button
                      key={l.hex} type="button" onClick={() => setLeatherHex(l.hex)} aria-label={`چرم ${l.name}`}
                      className={cn(
                        "h-6 w-6 rounded-full border transition",
                        leatherHex === l.hex ? "ring-2 ring-brand ring-offset-1" : "border-black/15"
                      )}
                      style={{ backgroundColor: l.hex }}
                    />
                  ))}
                </div>
              )}
              {(kind === "bracelet" || (kind === "necklace" && necklaceStyle === "thread")) && (
                <div className="relative flex-none">
                  <button
                    type="button" onClick={() => setClaspOpen((v) => !v)}
                    aria-expanded={claspOpen} aria-haspopup="dialog"
                    className={cn(
                      "flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs transition",
                      claspOpen ? "border-brand/50 bg-brand/5 text-brand-dark" : "border-gray-200 bg-white text-gray-700 hover:border-brand/40"
                    )}
                  >
                    <span className="text-gray-400">قفل</span>
                    <span className="font-semibold text-brand-dark">{claspName}</span>
                    <span aria-hidden className="text-[9px] text-gray-400">▾</span>
                  </button>
                  {claspOpen && (
                    <>
                      <button type="button" aria-label="بستن" className="fixed inset-0 z-20 cursor-default" onClick={() => setClaspOpen(false)} />
                      <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-black/10 bg-white p-3 shadow-xl shadow-brand/10">
                        <p className="mb-2.5 text-xs font-bold text-gray-700">قفل</p>
                        <div role="group" aria-label="قفل" className="flex flex-wrap items-center gap-2">
                          <div className="flex flex-none gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                            {CLASPS.map((c) => (
                              <button
                                key={c.kind} type="button" onClick={() => pickClasp(c.kind as ClaspKind)}
                                className={cn(
                                  "whitespace-nowrap rounded-full px-3 py-1.5 transition",
                                  clasp === c.kind ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500 hover:text-gray-800"
                                )}
                              >
                                {c.name}
                                <span className="mr-1 text-[10px] text-gray-400">+{toman(c.price)}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                        {isKnot && (
                          <div className="mt-2 flex w-full flex-col gap-2 rounded-xl bg-gray-50 p-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-600">مهره‌های سر قفل</span>
                              <button
                                type="button" onClick={() => { setHeadBeads([null, null]); setSlotFocus(0); }}
                                className="text-[11px] text-gray-400 transition hover:text-gray-700"
                              >پاک</button>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {[0, 1].map((slot) => {
                                const hb = headBeads[slot];
                                return (
                                  <button
                                    key={slot} type="button"
                                    onClick={() => setSlotFocus(slotFocus === slot ? null : slot)}
                                    title="انتخاب این مهره"
                                    className={cn(
                                      "flex min-w-0 items-center gap-1.5 rounded-xl border bg-white px-2 py-1.5 text-xs transition",
                                      slotFocus === slot ? "border-brand ring-1 ring-brand/30" : "border-gray-200 text-gray-600 hover:border-brand/40"
                                    )}
                                  >
                                    <span className="relative inline-block h-6 w-6 flex-none overflow-hidden rounded-full border border-dashed border-gray-300 bg-gray-50">
                                      {hb && <Image src={hb.image} alt="" fill sizes="24px" className="object-cover" />}
                                    </span>
                                    <span className="min-w-0 truncate">{hb?.name ?? "انتخاب مهره"}</span>
                                  </button>
                                );
                              })}
                            </div>
                            <p className="text-[10px] leading-4 text-gray-400">روی یکی از دو جای خالی یا این دکمه‌ها بزن، بعد مهره را از لیست انتخاب کن.</p>
                          </div>
                        )}
                        <button
                          type="button" onClick={() => { setClaspPhotoOpen(true); setClaspOpen(false); }}
                          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full border border-gray-200 py-1.5 text-[11px] text-gray-600 transition hover:border-brand/40 hover:text-brand"
                        >
                          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                            <rect x="2.5" y="5" width="15" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                            <circle cx="10" cy="10.5" r="2.8" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M7 5l1-1.5h4L13 5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                          </svg>
                          عکس قفل
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-none items-center gap-1.5 ps-1">
              <button
                type="button" onClick={() => setPhotoOpen(true)} title="عکس مدل" aria-label="عکس مدل"
                className="inline-flex h-8 w-8 flex-none items-center justify-center gap-1 rounded-full border border-brand/30 bg-white text-[11px] font-medium text-brand-dark transition hover:bg-brand/5"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                  <rect x="2.5" y="5" width="15" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="10" cy="10.5" r="2.8" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M7 5l1-1.5h4L13 5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </button>
              <Link
                href="#builder-gallery" aria-label="نمونه‌کارها" title="نمونه‌کارها"
                className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-brand/30 bg-white text-xs font-medium text-brand"
              >↓</Link>
            </div>
          </div>
        </div>

        {/* نوار موبایل */}
        <div className="flex items-center justify-between gap-2 lg:hidden">
          <p className="min-w-0 max-w-[46%] flex-none truncate text-xs text-gray-600">
            <b className="text-gray-800">{TYPE_LABELS[kind]}</b> · {kind === "bracelet" ? KIND_STYLE[model] : kind === "necklace" ? KIND_STYLE[necklaceStyle] : "۳۳ دانه"} · نخ {THREAD_COLORS.find((c) => c.id === threadId)?.name}
          </p>
          <button
            type="button" onClick={() => setSettingsOpen((v) => !v)} data-tour="settings"
            className="flex h-9 flex-none items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 text-xs font-medium text-gray-700 shadow-sm active:bg-gray-50"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
            تنظیمات
          </button>
        </div>

        {/* پنل تنظیمات موبایل */}
        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-brand/10 lg:hidden"
            >
              <div className="space-y-3 p-3">
                <div role="group" aria-label="نوع زیورآلات" className="flex gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                  {(Object.keys(TYPE_LABELS) as BuilderKind[]).map((k) => (
                    <button key={k} type="button" onClick={() => { setKind(k); if (k === "tasbih" || kind === "tasbih") { setPlaced([]); setHeadBeads([null, null]); setSlotFocus(null); } }}
                      className={cn("flex-1 whitespace-nowrap rounded-full px-2 py-1.5 transition", kind === k ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500")}
                    >{TYPE_LABELS[k]}</button>
                  ))}
                </div>
                {kind === "bracelet" && (
                  <div role="group" aria-label="مدل دستبند" className="flex gap-0.5 rounded-full bg-gray-100 p-0.5 text-xs">
                    {BRACELET_MODELS.map((m) => (
                      <button key={m.kind} type="button" onClick={() => setModel(m.kind as BuilderModel)}
                        className={cn("flex-1 whitespace-nowrap rounded-full px-2 py-1.5 transition", model === m.kind ? "bg-white font-semibold text-brand-dark shadow-sm" : "text-gray-500")}
                      >{m.name}</button>
                    ))}
                  </div>
                )}
                {(kind === "bracelet" || (kind === "necklace" && necklaceStyle === "thread")) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {CLASPS.map((c) => (
                      <button key={c.kind} type="button" onClick={() => pickClasp(c.kind as ClaspKind)}
                        className={cn("rounded-full px-3 py-1.5 text-xs transition", clasp === c.kind ? "bg-brand/10 font-semibold text-brand-dark ring-1 ring-brand/40" : "bg-gray-50 text-gray-500")}
                      >قفل {c.name} <span className="text-[9px] text-gray-400">+{toman(c.price)}</span></button>
                    ))}
                  </div>
                )}
                {isKnot && (
                  <div className="rounded-2xl bg-gray-50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-gray-600">مهره‌های سر قفل</span>
                      <button type="button" onClick={() => { setHeadBeads([null, null]); setSlotFocus(0); }} className="text-[11px] text-gray-400 hover:text-gray-700">پاک</button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[0, 1].map((slot) => {
                        const hb = headBeads[slot];
                        return (
                          <button key={slot} type="button" onClick={() => setSlotFocus(slot)}
                            className={cn("flex min-w-0 items-center gap-1.5 rounded-xl border bg-white px-2 py-1.5 text-xs", slotFocus === slot ? "border-brand" : "border-gray-200 text-gray-600")}
                          >
                            <span className="relative inline-block h-6 w-6 flex-none overflow-hidden rounded-full border border-dashed border-gray-300 bg-gray-50">
                              {hb && <Image src={hb.image} alt="" fill sizes="24px" className="object-cover" />}
                            </span>
                            <span className="min-w-0 truncate">{hb?.name ?? "انتخاب مهره"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <button type="button" onClick={() => { setThreadOpen(true); setSettingsOpen(false); }}
                  className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border border-black/15" style={{ backgroundColor: threadHex }} />
                    نخ {THREAD_COLORS.find((c) => c.id === threadId)?.name}
                  </span>
                  <span aria-hidden className="text-[9px] text-gray-400">▾</span>
                </button>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-gray-500">سایز مچ: {faNum(wristCm)} سانت</label>
                  <input type="range" min={12} max={22} step={0.5} value={wristCm}
                    onChange={(e) => setWristCm(parseFloat(e.target.value))}
                    className="h-2 w-full accent-[#156563]" aria-label="سایز مچ" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-0 lg:overflow-hidden">
          {/* ستون راست: خلاصه + بوم + دکمه‌ها */}
          <div className="relative flex shrink-0 flex-col gap-2 lg:min-h-0 lg:flex-1">
            {/* خلاصه‌ی قیمت */}
            <div data-tour="summary" className="rounded-2xl border border-brand/15 bg-gradient-to-b from-brand/5 to-white p-3 shadow-sm">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-brand px-2 py-2 text-center text-white">
                  <p className="text-[11px] text-white/80">قیمت</p>
                  <p className="text-base font-extrabold leading-6 sm:text-lg">{toman(total)}</p>
                </div>
                <div className="rounded-xl bg-white px-2 py-2 text-center ring-1 ring-black/5">
                  <p className="text-[11px] text-gray-500">{kind === "necklace" ? "طول گردن" : "طول دستبند"}</p>
                  <p className="text-base font-extrabold leading-6 text-gray-800 sm:text-lg">
                    {displayLenCm.toLocaleString("fa-IR", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} سانت
                  </p>
                </div>
                <div className="rounded-xl bg-white px-2 py-2 text-center ring-1 ring-black/5">
                  <p className="text-[11px] text-gray-500">تعداد مهره</p>
                  <p className="text-base font-extrabold leading-6 text-gray-800 sm:text-lg">
                    {headCount > 0 ? `${faNum(placed.length)} + ${faNum(headCount)}` : faNum(placed.length)}
                  </p>
                </div>
              </div>
              {kind === "bracelet" && (
                <button type="button" onClick={() => setWristOpen(true)} className="mt-2 text-xs font-medium text-brand hover:underline">
                  راهنمای سایز مچ
                </button>
              )}
            </div>

            {/* بوم */}
            <div data-tour="canvas" className="relative flex min-h-[240px] flex-1 shrink-0 select-none flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm lg:min-h-0">
              <p className="pointer-events-none shrink-0 px-3 pt-2 text-center text-[11px] text-gray-400">
                {placed.length ? "با کلیک روی مهره‌ی بوم حذفش کن" : "با کلیک روی مهره‌ها شروع کن"}
              </p>
              <div className="flex min-h-0 w-full flex-1 items-center justify-center p-3">
                {kind === "bracelet" ? (
                  <BraceletArtwork
                    spec={{ ...canvasSpec, onBeadClick: removeAt } as BraceletDesignSpec}
                    className="h-full max-h-[760px] w-full max-w-[760px] select-none [-webkit-touch-callout:none]"
                  />
                ) : kind === "necklace" ? (
                  <NecklaceArtwork
                    beadIds={beadIds}
                    style={necklaceStyle}
                    threadHex={threadHex}
                    clasp={clasp as ClaspKind}
                    headBeads={canvasHeads}
                    highlightSlot={slotFocus}
                    missingSlots={slotWarn ? emptySlots : []}
                    onSlotClick={necklaceStyle === "thread" && isKnot ? (slot: number) => setSlotFocus((s) => (s === slot ? null : slot)) : undefined}
                  />
                ) : (
                  <TasbihArtwork beadIds={beadIds.slice(0, 33)} threadHex={threadHex} headImage={null} imameImage={null} />
                )}
              </div>
              {!placed.length && (
                <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-3">
                  <span className="rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    از پالت سمت چپ مهره انتخاب کن
                  </span>
                </div>
              )}
            </div>

            {/* دکمه‌های عملیات */}
            <div data-tour="actions" className="flex flex-none items-center gap-1.5">
              <button
                type="button" onClick={undo} disabled={!history.length}
                aria-label="واگرد" title="واگرد"
                className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-gray-200 bg-white text-sm text-gray-600 transition hover:bg-gray-50 active:scale-95 disabled:opacity-40"
              >↩</button>
              <button
                type="button" onClick={redo} disabled={!future.length}
                aria-label="ازنو" title="ازنو"
                className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-gray-200 bg-white text-sm text-gray-600 transition hover:bg-gray-50 active:scale-95 disabled:opacity-40"
              >↪</button>
              <button
                type="button" onClick={clearAll} disabled={!placed.length}
                aria-label="پاک‌کردن همه" title="پاک‌کردن همه"
                className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-gray-200 bg-white text-sm text-gray-600 transition hover:bg-gray-50 active:scale-95 disabled:opacity-40"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" />
                </svg>
              </button>
              <button
                type="button" onClick={saveDesign} data-tour="save" disabled={!placed.length}
                className="h-9 flex-none whitespace-nowrap rounded-full border border-brand px-3 text-xs font-medium text-brand transition hover:bg-brand/5 active:scale-95 disabled:opacity-40"
              >ذخیره و اشتراک</button>
              <button
                type="button" onClick={addToCart} data-tour="cart" disabled={!placed.length}
                className="h-9 min-w-0 flex-1 whitespace-nowrap rounded-full bg-brand px-3 text-xs font-bold text-white shadow-sm shadow-brand/30 transition hover:bg-brand-dark active:scale-95 disabled:opacity-40"
              >افزودن به سبد خرید</button>
            </div>
          </div>

          {/* جداکننده */}
          <div aria-hidden className="relative z-10 hidden h-2.5 flex-none rounded-t-2xl border-t border-black/5 bg-white shadow-[0_-4px_10px_rgba(0,0,0,0.05)] lg:hidden" style={{ height: 10 }} />

          {/* پالت مهره‌ها */}
          <aside data-tour="list" className="flex shrink-0 flex-col gap-2 lg:min-h-0 lg:w-[clamp(280px,44%,380px)] lg:flex-none">
            {/* فیلترها */}
            <div className="flex flex-none flex-col gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button" onClick={() => setSearchOpen((v) => !v)}
                  aria-label="جستجوی سنگ" aria-expanded={searchOpen}
                  className="relative flex h-8 w-8 flex-none items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition hover:border-brand/40"
                >
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M13.5 13.5L17.5 17.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
                <div className="min-w-0 flex-1">
                  <div data-tour="size-filter" className="flex flex-shrink-0 gap-1.5" role="group" aria-label="فیلتر سایز مهره">
                    {([[8, "۸ میل"], [6, "۶ میل"], [0, "همه"]] as [8 | 6 | 0, string][]).map(([v, l]) => (
                      <button
                        key={v} type="button" onClick={() => setSizeFilter(v)}
                        className={cn(
                          "flex-1 whitespace-nowrap rounded-full border px-3 py-1 text-xs transition",
                          sizeFilter === v ? "border-brand bg-brand text-white" : "border-gray-200 bg-white text-gray-600 hover:border-brand/50"
                        )}
                      >{l}</button>
                    ))}
                  </div>
                </div>
              </div>
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <input
                      autoFocus value={search} onChange={(e) => setSearch(e.target.value)}
                      placeholder="جستجوی سنگ یا خاصیت…"
                      aria-label="جستجوی سنگ"
                      className="h-9 w-full rounded-full bg-gray-50 px-4 text-xs text-gray-700 outline-none ring-1 ring-black/5 transition focus:bg-white focus:ring-2 focus:ring-brand/25"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* دسته‌ها + شبکه مهره‌ها */}
            <div className="flex min-h-0 items-start gap-3">
              <div className="flex w-[92px] flex-none flex-col gap-1 overflow-y-auto border-l border-gray-100 pl-2 nice-scroll" style={{ maxHeight: "420px" }}>
                <div className="mb-1 flex gap-1 rounded-full bg-gray-100 p-0.5 text-[10px]">
                  <button
                    type="button" onClick={() => { setTab("stone"); setCat("همه"); }}
                    className={cn("flex-1 rounded-full py-1 transition", tab === "stone" ? "bg-white font-medium text-gray-800 shadow-sm" : "text-gray-500")}
                  >سنگ</button>
                  <button
                    type="button" onClick={() => setTab("extra")}
                    className={cn("flex-1 rounded-full py-1 transition", tab === "extra" ? "bg-white font-medium text-gray-800 shadow-sm" : "text-gray-500")}
                  >جانبی</button>
                </div>
                {tab === "stone" && stoneCats.map((c) => (
                  <button
                    key={c} type="button" onClick={() => setCat(c)}
                    className={cn(
                      "border-r-2 px-1.5 py-1.5 text-right text-[12.5px] leading-[18px] transition",
                      cat === c ? "border-brand font-bold text-gray-800" : "border-transparent text-gray-500 hover:text-gray-800"
                    )}
                  >{c}</button>
                ))}
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto pl-1 nice-scroll" style={{ maxHeight: "440px" }} ref={paletteRef}>
                <div className="flex flex-col gap-1.5">
                  <div className="grid grid-cols-3 gap-1">
                    {filteredBeads.map((b) => <BeadCard key={b.id} b={b} />)}
                  </div>
                  {!filteredBeads.length && (
                    <p className="py-10 text-center text-xs text-gray-400">مهره‌ای با این فیلترها پیدا نشد</p>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>

      {/* گالری نمونه‌کارها */}
      <section id="builder-gallery" className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-black tracking-tight text-jade-ink sm:text-2xl">نمونه‌کارهای ساخته‌شده</h2>
            <p className="mt-1 text-xs text-jade-soft">طرح‌هایی که مشتری‌ها با زیورآلات‌ساز ساختن و ما با دست ساختیم</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
          {GALLERY_SAMPLES.map((s) => (
            <button
              key={s.id} type="button" onClick={() => setSampleOpen(s)}
              className="group overflow-hidden rounded-2xl bg-white text-right shadow-sm ring-1 ring-black/5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-mint to-white p-2">
                {s.design ? (
                  <SampleArtwork design={s.design} className="h-full w-full transition duration-500 group-hover:scale-[1.05]" />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-gray-400">بدون طرح</div>
                )}
                <span className="absolute bottom-2 right-2 rounded-full bg-black/45 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-md">
                  طرح در زیورآلات‌ساز
                </span>
              </div>
              {s.realImage && (
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={s.realImage} alt={`نمونه‌ی واقعی ${s.title}`} width={320} height={240} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                </div>
              )}
              <div className="p-2.5">
                <h3 className="line-clamp-1 text-xs font-bold text-jade-ink">{s.title}</h3>
                <p className="mt-0.5 text-[10.5px] text-gray-500">
                  {TYPE_LABELS[s.kind]} · {toman(s.design?.totalPrice ?? 0)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* مودال‌ها */}
      <ThreadPicker open={threadOpen} onClose={() => setThreadOpen(false)} value={threadId} onPick={setThreadId} />
      <WristGuide open={wristOpen} onClose={() => setWristOpen(false)} onPick={setWristCm} />
      <PhotoModel open={photoOpen} onClose={() => setPhotoOpen(false)} kind={kind} model={model} />
      <ClaspPhoto open={claspPhotoOpen} onClose={() => setClaspPhotoOpen(false)} clasp={clasp as ClaspKind} />
      <SaveShare open={saveOpen} onClose={() => setSaveOpen(false)} link={savedLink} code={savedCode} />
      <SampleModal sample={sampleOpen} onClose={() => setSampleOpen(null)} onOpenInBuilder={openSample} />

      {/* تور آموزش */}
      {tour !== null && (
        <Tour
          step={tour}
          onNext={() => (tour + 1 >= TOUR_STEPS.length ? (setTour(null), window.localStorage.setItem("builder-tour-done", "1")) : setTour(tour + 1))}
          onSkip={() => { setTour(null); window.localStorage.setItem("builder-tour-done", "1"); }}
        />
      )}
    </div>
  );
}