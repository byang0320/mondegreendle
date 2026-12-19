import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const sans = localFont({
  src: "./fonts/dm-sans.woff2",
  weight: "400 700",
  variable: "--font-dm-sans",
});

const serif = localFont({
  src: [
    { path: "./fonts/fraunces.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/fraunces-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-fraunces",
});

export const metadata: Metadata = {
  title: {
    default: "Mondegreendle",
    template: "%s | Mondegreendle",
  },
  description: "Listen to a song clip and guess what the singer actually said.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
