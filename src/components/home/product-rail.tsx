"use client";

import { ProductCard, ProductLite } from "@/components/shared/product-card";
import { Carousel } from "@/components/shared/carousel";
import { SectionHeading } from "@/components/shared/section-heading";

export function ProductRail({
  title,
  subtitle,
  products,
  moreHref,
  embedded,
}: {
  title: string;
  subtitle?: string;
  products: (ProductLite & { id: string })[];
  moreHref?: string;
  embedded?: boolean;
}) {
  if (!products.length) return null;
  return (
    <section className={embedded ? "" : "mx-auto max-w-7xl px-4 py-10 lg:px-6"}>
      <SectionHeading title={title} subtitle={subtitle} href={moreHref} />
      <Carousel>
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </Carousel>
    </section>
  );
}
