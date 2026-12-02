"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Carousel({
  children,
  className,
  slideClass,
}: {
  children: React.ReactNode[];
  className?: string;
  slideClass?: string;
}) {
  const [emblaRef, embla] = useEmblaCarousel({
    align: "start",
    loop: false,
    direction: "rtl",
    dragFree: true,
    breakpoints: {
      "(min-width: 768px)": { dragFree: false, containScroll: "trimSnaps" },
    },
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const onSelect = useCallback(() => {
    if (!embla) return;
    setCanPrev(embla.canScrollPrev());
    setCanNext(embla.canScrollNext());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    const raf = requestAnimationFrame(onSelect);
    embla.on("select", onSelect);
    embla.on("reInit", onSelect);
    return () => cancelAnimationFrame(raf);
  }, [embla, onSelect]);

  return (
    <div className={cn("relative", className)}>
      <div ref={emblaRef} className="overflow-hidden py-1" dir="rtl">
        <div className="flex gap-4">
          {children.map((child, i) => (
            <div
              key={i}
              className={cn(
                "min-w-0 shrink-0 grow-0 basis-[72%] sm:basis-[46%] md:basis-[34%] lg:basis-[24%] xl:basis-[20%]",
                slideClass
              )}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute -top-12 left-0 flex gap-2">
        <button
          type="button"
          aria-label="قبلی"
          onClick={() => embla?.scrollPrev()}
          disabled={!canPrev}
          className={cn(
            "pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow transition-all hover:border-primary/40 hover:text-primary disabled:opacity-30",
          )}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="بعدی"
          onClick={() => embla?.scrollNext()}
          disabled={!canNext}
          className={cn(
            "pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow transition-all hover:border-primary/40 hover:text-primary disabled:opacity-30",
          )}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
