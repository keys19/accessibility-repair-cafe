import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Common Ground",
  description:
    "A peer-help forum for fixing everyday tech, from people who've already fixed the same thing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={atkinson.variable}>
      <body className="min-h-screen bg-page font-sans text-ink">
        <a
          href="#main"
          className="sr-only z-50 bg-sceptre px-lg py-md font-bold text-on-dark focus:not-sr-only focus:absolute focus:top-sm focus:left-sm"
        >
          Skip to main content
        </a>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
