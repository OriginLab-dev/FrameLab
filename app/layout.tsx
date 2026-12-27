import type { Metadata, Viewport } from "next";
import { Commissioner, SUSE, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const suse = SUSE({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-suse",
  display: "swap",
});

const commissioner = Commissioner({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-commissioner",
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-spline-sans-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FrameLab — Interactive 3D Gallery",
  description:
    "A cinematic dark-petrol gallery of interactive 3D studies, motion graphics, and atmospheric web experiences.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#070C0E",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${suse.variable} ${commissioner.variable} ${splineSansMono.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
