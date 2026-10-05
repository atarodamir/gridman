/**
 * A small wrapper component that adds proper `role="region"` + `aria-label`
 * to any section, for screen-reader users. Designed to be used by the
 * homepage to mark the featured-products section.
 *
 * Usage:
 *   <SectionWithAria ariaLabel="محصولات ویژه" id="products" className="...">
 *     {children}
 *   </SectionWithAria>
 *
 * Server-component safe (no "use client"), so it can wrap RSC trees.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

export interface SectionWithAriaProps {
  /** Visible label for assistive tech (screen readers announce this). */
  ariaLabel: string;
  /** Optional id — preserves anchor links like #products. */
  id?: string;
  /** Optional extra Tailwind classes — preserved verbatim. */
  className?: string;
  /** ARIA role. Defaults to "region" — change to "search" or "navigation" when appropriate. */
  role?: React.AriaRole;
  /** Optional visually-hidden heading for screen readers (recommended). */
  hiddenHeading?: string;
  /** Element tag to render. Defaults to <section>. */
  as?: React.ElementType;
  children: React.ReactNode;
}

export function SectionWithAria({
  ariaLabel,
  id,
  className,
  role = "region",
  hiddenHeading,
  as: Tag = "section",
  children,
}: SectionWithAriaProps) {
  return (
    <Tag
      id={id}
      role={role}
      aria-label={ariaLabel}
      className={cn(className)}
    >
      {hiddenHeading ? (
        <h2 className="sr-only">{hiddenHeading}</h2>
      ) : null}
      {children}
    </Tag>
  );
}

/**
 * Convenience preset for the featured-products section on the homepage.
 * Drop it around the featured products grid for instant accessibility.
 *
 *   <FeaturedSection>
 *     <ProductCard ... />
 *   </FeaturedSection>
 */
export function FeaturedSection({
  id = "products",
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <SectionWithAria
      ariaLabel="محصولات ویژه"
      hiddenHeading="محصولات ویژه ApplePlus"
      id={id}
      className={className}
    >
      {children}
    </SectionWithAria>
  );
}
