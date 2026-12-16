import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Mondegreendle",
    template: "%s | Mondegreendle",
  },
  description: "Listen to a song clip and guess what the singer actually said.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
