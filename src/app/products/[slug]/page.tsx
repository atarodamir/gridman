import { ProductDetail } from "./product-detail-client";

export const metadata = {
  title: "جزئیات محصول",
};

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetail slug={slug} />;
}
