import type { Metadata } from "next";
import { Fraunces, Inter, Lora } from "next/font/google";
import "./globals.css";
import { SiteHeader, SiteFooter } from "@/components/chrome";
import { SITE } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Body copy's serif. Headings use Inter — see --font-sans / --font-serif in globals.css.
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap" });
// Reserved for .font-display: the fiction's own voice (artifact documents, goal
// statements, pull-quotes) — separate from headings, unchanged by the Inter/Lora switch.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  openGraph: { siteName: SITE.name, type: "website" },
  title: { default: `${SITE.name}: build and debate design fictions`, template: `%s · ${SITE.name}` },
  description: SITE.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable} ${fraunces.variable}`}>
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
