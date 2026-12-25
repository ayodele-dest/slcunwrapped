import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anybody } from "next/font/google";
import "./globals.css";

const anybody = Anybody({
  variable: "--font-anybody",
  axes: ["wdth"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SLC Unwrapped 2026",
  description: "Unwrap your SLC story from 2026.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#1e0620",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anybody.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
