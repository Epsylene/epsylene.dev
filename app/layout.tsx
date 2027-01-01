import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "./components/site-header";
import "./globals.css";

// Greek and Cyrillic are needed by the etymologies in /projects/words
const sourceSans = Source_Sans_3({
  subsets: ["latin", "latin-ext", "greek", "greek-ext", "cyrillic"],
  style: ["normal", "italic"],
  variable: "--font-source-sans",
});

const berkeleyMono = localFont({
  src: [
    { path: "../public/fonts/BerkeleyMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/BerkeleyMono-Bold.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/BerkeleyMono-Italic.woff2", weight: "400", style: "italic" },
    { path: "../public/fonts/BerkeleyMono-BoldItalic.woff2", weight: "700", style: "italic" },
  ],
  variable: "--font-berkeley-mono",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: "epsylene", template: "%s — epsylene" },
  description: "Victor Rodriguez: high-performance computing, history and languages",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sourceSans.variable} ${berkeleyMono.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
