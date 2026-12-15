import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const papyrus = localFont({
  src: "../../public/fonts/papyrus.woff2",
  variable: "--font-papyrus-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Avatar Wiki", template: "%s | Avatar Wiki" },
  description: "A fan wiki for James Cameron's Avatar universe.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={papyrus.variable}>
      <body className="min-h-dvh">
        {/* Header placeholder: the real header comes in Phase 4. */}
        {children}
      </body>
    </html>
  );
}
