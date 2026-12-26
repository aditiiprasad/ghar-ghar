import type { Metadata, Viewport } from "next";
import { Nunito, Jersey_15, Shrikhand } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const display = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const pixel = Jersey_15({ subsets: ["latin"], weight: "400", variable: "--font-pixel" });
const body = Nunito({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "ghar ghar",
  description: "A little home in Gurugram. Walk in, turn on the radio, feed the parrot, leave a letter.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, viewportFit: "cover", themeColor: "#e2b795" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${display.variable} ${pixel.variable} ${body.variable}`}><body>{children}</body></html>;
}
