import Link from "next/link";
import { CONFIG } from "@/lib/config";

const GYM_HERO_IMAGE =
  "https://gymleco.com/cdn/shop/articles/Namnlos-design-11-1024x1024_d4ce94a4-804f-4bfc-92b7-301446618d4e.png?v=1789395797&width=1024";

const dailySchedule = [
  {
    time: "06:30 – 07:30",
    session: "Barbell Strength & Mechanics",
    coach: "Coach M. Reyes",
    spots: "14 / 16 Booked",
  },
  {
    time: "09:00 – 10:00",
    session: "Conditioning & Erg Intervals",
    coach: "Coach D. Santos",
    spots: "18 / 20 Booked",
  },
  {
    time: "17:30 – 18:30",
    session: "Olympic Lifting Foundations",
    coach: "Coach K. Navarro",
    spots: "10 / 12 Booked",
  },
  {
    time: "19:00 – 20:00",
    session: "Posterior Chain & Mobility",
    coach: "Coach A. Villanueva",
    spots: "12 / 16 Booked",
  },
];

const membershipTiers = [
  {
    tier: "Open Floor",
    price: "$49.99 / mo",
    terms:
      "Full 05:00–23:00 access to free-weight racks, calibrated plates, and conditioning turf with digital pass check-in.",
  },
  {
    tier: "Club & Classes",
    price: "$89.99 / mo",
    terms:
      "Includes unlimited small-group strength and conditioning sessions plus priority roster reservations in the member portal.",
  },
  {
    tier: "Coaching Roster",
    price: "$149.99 / mo",
    terms:
      "Monthly 1-on-1 programming review, body composition tracking, and full multi-club desk access.",
  },
];

export default function HomePage() {
  return (
    <div className="flex-1">
      {/* ====================================================================
          FULL-BLEED ARCHITECTURAL HERO (Matches Reference Layout)
         ==================================================================== */}
      <section
        id="facilities"
        aria-labelledby="hero-heading"
        className="relative isolate flex min-h-[540px] w-full items-center overflow-hidden bg-[var(--header-bg)] lg:min-h-[620px]"
      >
        {/* Full-Width Gym Facility Photograph */}
        <img
          src={GYM_HERO_IMAGE}
          alt="PulseFit main strength floor with calibrated dumbbells, benches, and power racks"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />

        {/* Directional Left Scrim for High-Contrast Editorial Readability */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: "var(--hero-scrim)" }}
          className="absolute inset-0 -z-10"
        />

        <div className="mx-auto w-full max-w-7xl px-[var(--space-6)] py-[var(--space-16)] lg:py-[var(--space-20)]">
          <div className="max-w-xl space-y-[var(--space-6)]">
            <h1
              id="hero-heading"
              className="font-[family-name:var(--font-family-serif)] text-5xl font-bold italic leading-[1.02] tracking-[-0.02em] text-[var(--hero-fg)] sm:text-6xl lg:text-[68px]"
            >
              For Every Body
            </h1>

            <div className="space-y-[var(--space-4)] text-base leading-relaxed text-[var(--hero-fg-muted)] sm:text-lg">
              <p className="max-w-[46ch]">
                Verify active member passes at the front desk, reserve small-group
                strength sessions, and audit live floor occupancy from one
                authenticated ledger.
              </p>
              <p className="max-w-[46ch]">
                Open daily from 05:00 to 23:00 across Main Strength Bay A and
                Conditioning Turf B. New member records activate immediately upon
                registration.
              </p>
            </div>

            {/* Dual Warm-Alabaster Pill Buttons */}
            <div className="flex flex-wrap items-center gap-[var(--space-3)] pt-[var(--space-3)]">
              <Link
                href={CONFIG.ROUTES.LOGIN}
                className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--btn-cream-bg)] px-[var(--space-6)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--btn-cream-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-cream-bg-hover)] active:scale-[0.99]"
              >
                Access Member Portal
              </Link>
              <Link
                href={CONFIG.ROUTES.REGISTER}
                className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-pill)] bg-[var(--btn-cream-bg)] px-[var(--space-6)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--btn-cream-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-cream-bg-hover)] active:scale-[0.99]"
              >
                Register New Member
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          DAILY CLASS ROSTER & SYSTEM LEDGER
         ==================================================================== */}
      <section
        id="classes"
        aria-labelledby="classes-heading"
        className="mx-auto max-w-7xl px-[var(--space-6)] py-[var(--space-16)]"
      >
        <div className="mb-[var(--space-8)] flex flex-wrap items-baseline justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] pb-[var(--space-4)]">
          <div>
            <p className="font-[family-name:var(--font-family-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              01 — Live Timetable
            </p>
            <h2
              id="classes-heading"
              className="mt-[var(--space-1)] font-[family-name:var(--font-family-serif)] text-3xl font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl"
            >
              Today&apos;s Floor Roster
            </h2>
          </div>
          <span className="font-[family-name:var(--font-family-mono)] text-xs uppercase tracking-wider text-[var(--color-status-ok-fg)]">
            Desk Check-In Active
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {dailySchedule.map((row) => (
            <div
              key={row.time}
              className="grid gap-[var(--space-2)] py-[var(--space-4)] sm:grid-cols-12 sm:items-center"
            >
              <span className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)] sm:col-span-3">
                {row.time}
              </span>
              <span className="text-base font-medium text-[var(--text-primary)] sm:col-span-4">
                {row.session}
              </span>
              <span className="text-sm text-[var(--text-muted)] sm:col-span-3">
                {row.coach}
              </span>
              <span className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-primary)] sm:col-span-2 sm:text-right">
                {row.spots}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ====================================================================
          CLUB OPERATIONS & MEMBERSHIP TIERS
         ==================================================================== */}
      <section
        id="operations"
        aria-labelledby="tiers-heading"
        className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
      >
        <div
          id="tiers"
          className="mx-auto max-w-7xl px-[var(--space-6)] py-[var(--space-16)]"
        >
          <div className="mb-[var(--space-10)] max-w-xl space-y-[var(--space-2)]">
            <p className="font-[family-name:var(--font-family-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              02 — Membership Plans &amp; Desk Access
            </p>
            <h2
              id="tiers-heading"
              className="font-[family-name:var(--font-family-serif)] text-3xl font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-4xl"
            >
              Transparent Club Tiers
            </h2>
          </div>

          <div className="grid gap-[var(--space-6)] md:grid-cols-3">
            {membershipTiers.map((item) => (
              <div
                key={item.tier}
                className="flex flex-col justify-between border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]"
              >
                <div className="space-y-[var(--space-3)]">
                  <div className="flex items-baseline justify-between gap-[var(--space-2)] border-b border-[var(--border-subtle)] pb-[var(--space-3)]">
                    <h3 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                      {item.tier}
                    </h3>
                    <span className="font-[family-name:var(--font-family-mono)] text-xs font-semibold text-[var(--color-primary)]">
                      {item.price}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                    {item.terms}
                  </p>
                </div>

                <div className="pt-[var(--space-6)]">
                  <Link
                    href={CONFIG.ROUTES.REGISTER}
                    className="inline-flex min-h-[var(--tap-target-min)] w-full items-center justify-center rounded-[var(--radius-pill)] border border-[var(--btn-secondary-border)] px-[var(--space-4)] text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-subtle)]"
                  >
                    Select {item.tier}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}