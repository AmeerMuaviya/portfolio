import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Backdrop } from "@/components/motion/Backdrop";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { PageTransitions } from "@/components/motion/PageTransitions";
import { SpeculationRules } from "@/components/motion/SpeculationRules";
import { Nav } from "@/components/Nav";
import { contact, profile } from "@/content/cv";
import "./globals.css";

const leagueGothic = localFont({
  src: "./fonts/league-gothic-latin.woff2",
  weight: "400",
  variable: "--font-display",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

const hankenGrotesk = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  weight: "100 900",
  variable: "--font-text",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(contact.site),
  title: `${profile.name} | ${profile.searchTitle}`,
  description: profile.searchDescription,
  authors: [{ name: profile.name, url: contact.site }],
  creator: profile.name,
  alternates: {
    canonical: "/",
    types: { "text/plain": "/llms.txt" },
  },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } },
  twitter: { card: "summary_large_image" },
  openGraph: {
    title: `${profile.name} — ${profile.title}`,
    description: profile.lede,
    url: contact.site,
    siteName: profile.name,
    locale: "en",
    type: "profile",
    firstName: profile.name.split(" ")[0],
    lastName: profile.name.split(" ")[1],
  },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${leagueGothic.variable} ${hankenGrotesk.variable}`}>
      <head>
        <PageTransitions />
        <SpeculationRules />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skipLink">
          Skip to content
        </a>
        <Backdrop />
        <Nav />
        {children}
        <MotionRoot />
      </body>
    </html>
  );
}
