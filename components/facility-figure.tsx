"use client";

import { useState } from "react";

interface FacilityFigureProps {
  src: string;
  alt: string;
  caption: string;
  locationCode: string;
}

export function FacilityFigure({
  src,
  alt,
  caption,
  locationCode,
}: FacilityFigureProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <figure className="lg:col-span-5">
      <div className="relative aspect-square w-full overflow-hidden border border-[var(--card-border)] bg-[var(--bg-surface-subtle)] p-[var(--space-3)]">
        {status === "loading" && (
          <div
            aria-live="polite"
            className="flex h-full w-full items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]"
          >
            Loading facility record...
          </div>
        )}

        {status === "error" ? (
          <div
            role="img"
            aria-label={alt}
            className="flex h-full w-full flex-col items-center justify-center gap-[var(--space-2)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-[var(--space-6)] text-center"
          >
            <span className="font-[family-name:var(--font-family-mono)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
              Facility Photograph Unavailable
            </span>
            <p className="max-w-xs text-sm text-[var(--text-muted)]">{alt}</p>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            onLoad={() => setStatus("loaded")}
            onError={() => setStatus("error")}
            className={`h-full w-full object-cover transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)] ${
              status === "loaded" ? "opacity-100" : "sr-only"
            }`}
          />
        )}
      </div>

      <figcaption className="mt-[var(--space-3)] flex items-center justify-between gap-[var(--space-2)] font-[family-name:var(--font-family-mono)] text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
        <span>{caption}</span>
        <span>{locationCode}</span>
      </figcaption>
    </figure>
  );
}