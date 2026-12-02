import { Suspense } from "react";
import { ProductsClient } from "./products-client";

export const metadata = {
  title: "محصولات",
  description: "خرید سنگ‌های طبیعی؛ دستبند، رینگ، آویز، رولر و گواشا و دکوری",
};

function ProductsFallback() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center"
      role="status"
      aria-label="در حال بارگذاری محصولات"
    >
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      <span className="sr-only">در حال بارگذاری محصولات…</span>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsFallback />}>
      <ProductsClient />
    </Suspense>
  );
}
