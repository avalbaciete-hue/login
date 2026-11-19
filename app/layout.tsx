import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { Navbar } from "@/components/navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "PulseFit — Fitness Club Operations & Member Portal",
    template: "%s | PulseFit",
  },
  description:
    "Member pass verification, coach rosters, and floor capacity records for strength and conditioning clubs.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased selection:bg-[var(--color-primary)] selection:text-[var(--color-primary-fg)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-[var(--space-4)] focus:top-[var(--space-4)] focus:z-50 focus:flex focus:min-h-[var(--tap-target-min)] focus:items-center focus:rounded-[var(--radius-md)] focus:bg-[var(--btn-primary-bg)] focus:px-[var(--space-4)] focus:text-sm focus:font-medium focus:text-[var(--btn-primary-fg)]"
        >
          Skip to main content
        </a>

        <Navbar />

        <main id="main-content" className="flex-1 flex flex-col">
          {children}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-[var(--space-6)] pb-[calc(var(--space-6)+env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-[var(--space-2)] px-[var(--space-6)] text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
            <p>PulseFit Club Management — Member &amp; Floor Operations</p>
            <p className="font-[family-name:var(--font-family-mono)] text-[11px]">
              © 2026 PulseFit
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}