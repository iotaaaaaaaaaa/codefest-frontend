import EventBadge from "./EventBadge";

function EventLandingContent({
  title,
  subtitle,
  teamSize,
  eventDates,
  registrationDeadline,
  actions
}) {
  return (
    <section className="landing">

      <h1>{title}</h1>

      <EventBadge
        subtitle={subtitle}
        teamSize={teamSize}
      />

      <div className="event-dates">
        <h2>{eventDates}</h2>
        <h2>Registration Deadline: {registrationDeadline}</h2>
      </div>

      {actions}

      <span className="scroll-hint">
        ↓ Scroll to explore
      </span>
    </section>
  );
}

export default EventLandingContent;