import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next, Fraunces } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ToastProvider } from "@/components/ui/toast";
import { getReadingPrefs } from "@/lib/reading-prefs-server";
import { prefsToHtmlAttributes } from "@/lib/prefs";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
  style: ["normal"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Common Ground", template: "%s – Common Ground" },
  description:
    "A peer-help forum for fixing everyday tech, from people who've already fixed the same thing.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const prefs = await getReadingPrefs();

  return (
    <html lang="en-GB" className={`${atkinson.variable} ${fraunces.variable} ${atkinsonMono.variable}`} {...prefsToHtmlAttributes(prefs)}>
      <body className="flex min-h-screen flex-col bg-page font-sans text-ink">
        <a
          href="#main"
          className="sr-only z-50 rounded-sm bg-awning-soil px-lg py-md font-semibold text-awning-wood focus:not-sr-only focus:fixed focus:top-sm focus:left-sm"
        >
          Skip to main content
        </a>
        <ToastProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
