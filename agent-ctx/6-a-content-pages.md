# Task 6-a — Content Pages (شناسنامه سنگ‌ها، ماه تولد، خواص، درباره ما، ورود)

Agent: content-pages agent
Date: 2025
Status: DONE

## Files created (all new, no existing file modified)

1. `src/components/shared/reveal.tsx` — client wrapper (framer-motion `whileInView`, viewport `once/margin:-40px`, ease `[0.22,1,0.36,1]`) so server components can animate content.
2. `src/components/shared/markdown.tsx` — client `MarkdownContent` (react-markdown) with custom h2/h3/p/strong/ul/li/blockquote/a styles.
3. `src/components/properties/stone-explorer.tsx` — client searchable stone grid (useState + useMemo filter on name), stone cards with radial-gradient circle, chakra badge, birth-month badges, product CTA link.
4. `src/app/articles/page.tsx` — server, `db.article.findMany({ orderBy: { createdAt: "desc" } })`, `force-dynamic`, emerald hero "هر سنگ یک شناسنامه داره", card grid (aspect-[16/10] img + Clock + faNum readTime), links to `/articles/[slug]`.
5. `src/app/articles/[slug]/page.tsx` — server, `params: Promise<{slug}>` awaited, `notFound()`, breadcrumb, big rounded image, markdown body via `MarkdownContent`, sticky sidebar (top-24) with meta + 3 related articles, `generateMetadata`.
6. `src/app/birth-month/page.tsx` — server, 12 month cards ordered by `monthNo` with faNum number, zodiac/element, stone color circles, trait chips (parseJson), links to detail.
7. `src/app/birth-month/[slug]/page.tsx` — server, emerald hero with month circle + zodiac + element + golden trait chips; stones cards (radial circle, chakra, description, "خرید محصولات این سنگ" → `/products?stone=`); related products via `ProductCard` (filter `isSample:false, stone:{ birthMonths:{ some:{ slug } } }`, take 8) in `grid grid-cols-2 lg:grid-cols-4 gap-4`; `generateMetadata`.
8. `src/app/properties/page.tsx` — server; properties chip cloud (alternating gold/cream/emerald styles → `/products?property=`) + `StoneExplorer` for stones grid with search.
9. `src/app/about/page.tsx` — emerald hero "از معدن تا مچ دست تو", 5-paragraph brand story + workshop image, 4 animated stat cards (faNum: 33 سنگ، 52 محصول، 12 هزار مشتری، 7 روز ضمانت), 4 branches with MapPin + tel:02144636169 / tel:09122281192, CTA to `/bracelet-builder`.
10. `src/app/login/page.tsx` — client page; Gem card `rounded-[2rem] stone-shadow`, Tabs ورود/ثبت‌نام, tel Input (digits normalized), primary submit → `toast.success("کد تأیید ارسال شد")`, 5-input OTP with auto-advance/backspace, resend/change-number actions; local sonner `<Toaster />` mounted (layout does not mount sonner).

## Notes for next agents
- DB fields used: `Article.image/readTime/excerpt/content`, `BirthMonth.monthNo/traits(JSON)/stones`, `Property.slug`, `Stone.color/color2/chakra/birthMonths`.
- `/products?stone=` and `/products?property=` links intentionally target the (separate) products page task.
- `Reveal` is the reusable client animation wrapper for server pages; do NOT import `motion` directly into server components (causes "createMotionComponent from server" 500 — that was fixed here in about page).
- Sonner Toaster is only mounted inside `/login` currently; global pages using ProductCard toasts rely on existing setup.

## Verification
- `bun run lint` → **0 errors**, only 4 harmless "unused eslint-disable directive" warnings (`@next/next/no-img-element` rule not enabled in this ESLint config; directives kept per task spec).
- HTTP checks via curl: `/articles` 200, `/articles/amethyst-properties` 200, `/birth-month` 200, `/birth-month/farvardin` 200, bad slug 404, `/properties` 200, `/about` 200, `/login` 200, home 200. dev.log clean, no runtime errors.
