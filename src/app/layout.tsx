import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "TokenTrim: cut your LLM bill",
  description: "Free LLM cost optimizer: see which cheaper models, caching and batching would save you money.",
  openGraph: { title: "TokenTrim: cut your LLM bill", description: "See what you could save on your LLM API bill. Free, no login.", type: "website" },
  twitter: { card: "summary_large_image", title: "TokenTrim: cut your LLM bill", description: "See what you could save on your LLM API bill. Free, no login." },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1020" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>);
}
