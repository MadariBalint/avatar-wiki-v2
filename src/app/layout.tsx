import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import ScrollToTopButton from "@/components/layout/ScrollToTopButton";
import MotionProvider from "@/components/MotionProvider";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const papyrus = localFont({
  src: "../../public/fonts/papyrus.woff2",
  variable: "--font-papyrus-face",
  display: "swap",
});

// `cover` lets the page use the whole screen; the safe-area padding keeps
// content clear of the notch. Pinch zoom stays on.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#e0f2fe",
};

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
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:shadow-lg"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Header />
          <ScrollToTopButton />
          {children}
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
