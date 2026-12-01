"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export function SectionHeading({
  title,
  subtitle,
  href,
  linkLabel = "مشاهده همه",
  light,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  light?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mb-6 flex flex-wrap items-end justify-between gap-3"
    >
      <div>
        <h2 className={`text-xl font-extrabold sm:text-2xl lg:text-[28px] ${light ? "text-cream" : "text-foreground"}`}>
          {title}
        </h2>
        {subtitle && <p className={`mt-1.5 text-sm ${light ? "text-cream/70" : "text-muted-foreground"}`}>{subtitle}</p>}
        <span className="mt-3 block h-[3px] w-14 rounded-full bg-gradient-to-l from-gold to-gold/20" />
      </div>
      {href && (
        <Link
          href={href}
          className={`group inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-all hover:gap-2.5 ${
            light
              ? "border-cream/25 text-cream hover:bg-cream/10"
              : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          {linkLabel}
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
        </Link>
      )}
    </motion.div>
  );
}
