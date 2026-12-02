import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/layout/providers";

const vazir = Vazirmatn({
  variable: "--font-vazir",
  subsets: ["arabic"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "سنگ آرا | گالری سنگ‌های طبیعی و دستبند اختصاصی",
    template: "%s | سنگ آرا",
  },
  description:
    "فروشگاه تخصصی سنگ‌های طبیعی؛ دستبند سنگی، رینگ، آویز، رولر و گواشا و ساخت دستبند اختصاصی با زیورآلات‌ساز آنلاین.",
  keywords: ["سنگ طبیعی", "دستبند سنگی", "رینگ سنگ", "گواشا", "رولر", "سنگ ماه تولد", "زیورآلات‌ساز"],
  openGraph: {
    title: "سنگ آرا | گالری سنگ‌های طبیعی",
    description: "مهره به مهره، مال خودت. ساخت دستبند اختصاصی و خرید سنگ‌های طبیعی.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e3f37",
  width: "device-width",
  initialScale: 1,
};

const themeInitScript = `(function(){try{var t=localStorage.getItem("sa-theme");if(t==="saffron"||t==="wine"){document.documentElement.dataset.theme=t;}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${vazir.variable} font-sans antialiased bg-background text-foreground min-h-screen flex flex-col`}>
        <Providers>
          <Header />
          <main className="min-w-0 flex-1">{children}</main>
          <Footer />
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
