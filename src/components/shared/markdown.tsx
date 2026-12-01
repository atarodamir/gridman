"use client";

import ReactMarkdown from "react-markdown";
import type { ReactNode } from "react";

type MdPartProps = { children?: ReactNode };

/** رندر محتوای markdown مقاله‌ها با استایل اختصاصی سایت */
export function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      components={{
        h2: ({ children }: MdPartProps) => (
          <h2 className="mt-8 mb-3 text-xl font-extrabold text-primary">{children}</h2>
        ),
        h3: ({ children }: MdPartProps) => (
          <h3 className="mt-6 mb-2 text-lg font-extrabold text-foreground">{children}</h3>
        ),
        p: ({ children }: MdPartProps) => (
          <p className="mb-4 text-[15px] leading-8 text-foreground/80">{children}</p>
        ),
        strong: ({ children }: MdPartProps) => <strong className="font-extrabold text-primary">{children}</strong>,
        ul: ({ children }: MdPartProps) => <ul className="mb-4 flex flex-col gap-2">{children}</ul>,
        li: ({ children }: MdPartProps) => (
          <li className="relative pr-6 text-[14px] leading-7 text-foreground/80 before:absolute before:right-1 before:top-[13px] before:h-1.5 before:w-1.5 before:rounded-full before:bg-gold">
            {children}
          </li>
        ),
        blockquote: ({ children }: MdPartProps) => (
          <blockquote className="mb-4 rounded-2xl border-r-4 border-gold bg-gold/10 px-5 py-3 text-[14px] leading-7 text-foreground/80">
            {children}
          </blockquote>
        ),
        a: ({ children, href }: MdPartProps & { href?: string }) => (
          <a href={href} className="font-bold text-primary underline decoration-gold/60 underline-offset-4">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
