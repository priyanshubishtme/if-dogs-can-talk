import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Fraunces, Instrument_Serif } from "next/font/google";
import { copy } from "@/app/content";
import "./globals.css";

const displayFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-book-sans",
  display: "swap",
});

const serifFont = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-book-serif",
  display: "swap",
});

const titleFont = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-book-title",
  display: "swap",
});

export const metadata: Metadata = {
  title: copy.metadata.title,
  description: copy.metadata.description,
  openGraph: {
    title: "If Dogs Could Talk",
    description: "An imagined picture-book and private local voice experience for every good dog.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html className={`${displayFont.variable} ${serifFont.variable} ${titleFont.variable}`} data-scroll-behavior="smooth" lang="en">
      <body>
        <a className="skip-link" href="#main">
          {copy.metadata.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
