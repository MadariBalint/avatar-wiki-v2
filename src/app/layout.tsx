import type { Metadata } from "next";
import localFont from "next/font/local";
import Header from "@/components/layout/Header";
import ScrollToTop from "@/components/layout/ScrollToTop";
import ScrollToTopButton from "@/components/layout/ScrollToTopButton";
import MotionProvider from "@/components/MotionProvider";
import { getSearchIndex } from "@/lib/category-data";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const papyrus = localFont({
  src: "../../public/fonts/papyrus.woff2",
  variable: "--font-papyrus-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Avatar Wiki", template: "%s | Avatar Wiki" },
  description: "A fan wiki for James Cameron's Avatar universe.",
  openGraph: { siteName: "Avatar Wiki", type: "website" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={papyrus.variable}>
      <body className="min-h-dvh">
        <MotionProvider>
          <Header searchIndex={getSearchIndex()} />
          <ScrollToTop />
          <ScrollToTopButton />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
