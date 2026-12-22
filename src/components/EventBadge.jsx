function EventBadge({ subtitle, teamSize }) {
  return (
    <div className="event-badge">
      {subtitle && <span>{subtitle}</span>}

      {subtitle && teamSize && (
        <span className="dot">●</span>
      )}

      {teamSize && (
        <span>
          {teamSize === 1
            ? "Individual"
            : `${teamSize} Members`}
        </span>
      )}
    </div>
  );
}

export default EventBadge;