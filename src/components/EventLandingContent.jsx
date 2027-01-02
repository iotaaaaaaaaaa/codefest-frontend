import EventBadge from "./EventBadge";

function EventLandingContent({
  title,
  subtitle,
  teamSize,
  eventDates,
  registrationDeadline,
  actions,
}) {
  return (
    <section className="flex min-h-[calc(100dvh-4rem)] min-w-0 flex-col items-start justify-center max-[399px]:justify-start max-[399px]:pt-6">
      <h1
        className="mb-[35px] max-w-full text-[clamp(56px,9vw,140px)] font-orbitron font-extrabold uppercase leading-none text-white max-[399px]:mb-[18px] max-[399px]:text-[clamp(38px,12vw,48px)] max-[399px]:leading-[1.05] max-[399px]:[overflow-wrap:anywhere]"
        style={{
          textShadow:
            "0 0 8px var(--accent), 0 0 18px color-mix(in srgb, var(--accent) 95%, transparent), 0 0 32px color-mix(in srgb, var(--accent) 35%, transparent)",
        }}
      >
        {title}
      </h1>

      <EventBadge subtitle={subtitle} teamSize={teamSize} />

      <div className="mt-[30px] min-w-0 max-w-full max-[399px]:mt-5">
        <h2 className="mb-5 mt-0 max-w-full font-orbitron text-2xl font-semibold text-[var(--accent)] [font-variant-caps:small-caps] max-[399px]:text-base max-[399px]:leading-[1.4] max-[399px]:[overflow-wrap:anywhere]">
          {eventDates}
        </h2>

        <h2 className="mb-5 mt-0 max-w-full font-orbitron text-2xl font-semibold text-[var(--accent)] [font-variant-caps:small-caps] max-[399px]:text-base max-[399px]:leading-[1.4] max-[399px]:[overflow-wrap:anywhere]">
          Registration Deadline: {registrationDeadline}
        </h2>
      </div>

      {actions}
    </section>
  );
}

export default EventLandingContent;
