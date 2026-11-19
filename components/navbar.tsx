"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONFIG } from "@/lib/config";

const sectionLinks = [
  { label: "FACILITIES", href: "/#facilities" },
  { label: "CLASSES", href: "/#classes" },
  { label: "OPERATIONS", href: "/#operations" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const hasToken = Boolean(
      localStorage.getItem("accessToken") ||
        localStorage.getItem("access_token") ||
        localStorage.getItem("token")
    );
    setIsLoggedIn(hasToken || pathname.startsWith("/dashboard"));
    setIsDark(document.documentElement.classList.contains("dark"));
  }, [pathname]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--header-border)] bg-[var(--header-bg)] pt-[env(safe-area-inset-top)] text-[var(--header-fg)]">
      <div className="mx-auto flex min-h-[var(--nav-height)] max-w-7xl flex-wrap items-center justify-between gap-[var(--space-4)] px-[var(--space-6)] py-[var(--space-2)]">
        {/* Left: Stacked Editorial Wordmark + Uppercase Section Links */}
        <div className="flex items-center gap-[var(--space-8)] lg:gap-[var(--space-10)]">
          <Link
            href={CONFIG.ROUTES.HOME}
            className="group inline-flex min-h-[var(--tap-target-min)] flex-col items-center justify-center text-[var(--header-fg)]"
          >
            <span className="font-[family-name:var(--font-family-serif)] text-xl font-normal uppercase leading-none tracking-[0.18em] sm:text-2xl">
              PULSEFIT
            </span>
            <span className="mt-1 flex w-full items-center gap-1.5">
              <span className="h-[1px] flex-1 bg-[var(--header-fg-muted)] opacity-50" />
              <span className="font-[family-name:var(--font-family-sans)] text-[8px] font-medium uppercase tracking-[0.34em] text-[var(--header-fg-muted)]">
                FITNESS
              </span>
              <span className="h-[1px] flex-1 bg-[var(--header-fg-muted)] opacity-50" />
            </span>
          </Link>

          <nav
            aria-label="Club sections"
            className="hidden items-center gap-[var(--space-6)] md:flex"
          >
            {sectionLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[var(--tap-target-min)] items-center text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--header-fg-muted)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:text-[var(--header-fg)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Member Login + Pill CTAs + Theme Toggle */}
        <nav
          aria-label="Member portal actions"
          className="flex flex-wrap items-center gap-[var(--space-3)]"
        >
          {!isLoggedIn ? (
            <>
              <Link
                href={CONFIG.ROUTES.LOGIN}
                aria-current={pathname === CONFIG.ROUTES.LOGIN ? "page" : undefined}
                className="inline-flex min-h-[var(--tap-target-min)] items-center px-[var(--space-2)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--header-fg)] transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)] hover:opacity-80"
              >
                Member Login
              </Link>

              <Link
                href={CONFIG.ROUTES.REGISTER}
                aria-current={pathname === CONFIG.ROUTES.REGISTER ? "page" : undefined}
                className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-primary-bg-hover)] active:scale-[0.99]"
              >
                Register
              </Link>
            </>
          ) : (
            <Link
              href={CONFIG.ROUTES.DASHBOARD}
              aria-current={pathname === CONFIG.ROUTES.DASHBOARD ? "page" : undefined}
              className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--btn-primary-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-primary-bg-hover)] active:scale-[0.99]"
            >
              Dashboard
            </Link>
          )}

          <Link
            href="/#tiers"
            className="hidden min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-pill)] border border-[var(--header-fg-muted)] px-[var(--space-6)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--header-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-white/10 sm:inline-flex"
          >
            Pricing
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={isDark}
            className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-pill)] border border-[var(--header-border)] text-[var(--header-fg-muted)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:border-[var(--header-fg-muted)] hover:text-[var(--header-fg)]"
          >
            {isDark ? (
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}