function EventBadge({ subtitle, teamSize }) {
  return (
    <>
      <style>{`
        @property --event-border-angle {
          syntax: "<angle>";
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes event-border-rotate {
          to { --event-border-angle: 360deg; }
        }
        @media (prefers-reduced-motion: reduce) {
          .event-badge-border { animation: none !important; }
        }
      `}</style>

      <div className="relative isolate inline-flex max-w-full items-center overflow-hidden rounded-xl p-[2px] shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_20%,transparent)] max-[399px]:flex-wrap">
        <span
          aria-hidden="true"
          className="event-badge-border pointer-events-none absolute inset-0 z-0 rounded-xl"
          style={{
            background:
              "conic-gradient(from var(--event-border-angle, 0deg), #222, var(--accent), #e5d9d2, var(--accent), #222)",
            animation: "event-border-rotate 4s linear infinite",
          }}
        />

        <div className="relative z-10 inline-flex max-w-full flex-wrap items-center gap-3 rounded-[10px] bg-[#080808] px-[18px] py-[10px] font-orbitron font-semibold tracking-[1px] text-white [font-variant-caps:small-caps] max-[399px]:gap-2 max-[399px]:px-2.5 max-[399px]:py-2 max-[399px]:text-xs">
          {subtitle && <span>{subtitle}</span>}

          {subtitle && teamSize && (
            <span className="text-xs text-[var(--accent)]">●</span>
          )}

          {teamSize && (
            <span>{teamSize === 1 ? "Individual" : `${teamSize} Members`}</span>
          )}
        </div>
      </div>
    </>
  );
}

export default EventBadge;
