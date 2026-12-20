import type { Metadata } from "next";
import type { ReactNode } from "react";
import { copy } from "@/app/content";
import "./globals.css";

export const metadata: Metadata = {
  title: copy.metadata.title,
  description: copy.metadata.description,
  openGraph: {
    title: "If Dogs Could Talk",
    description: "A little love, imagined from your stories.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body>
        <a className="skip-link" href="#main">
          {copy.metadata.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
