import { eventThemes } from "../store/eventThemes";
import EventLandingContent from "./EventLandingContent";
import TwinklingStars from "./TwinklingStars";
import EventPlanetCanvas from "./eventsSpace/EventPlanetCanvas";

function EventPage({ event, actions, children }) {
  const theme = eventThemes[event.name.toLowerCase()];
  const needsOrbitRoom =
    Boolean(theme?.planet) &&
    theme.planet.toLowerCase() !== "arithmetica";

  return (
    <main
      className={[
        "relative isolate grid min-h-screen gap-0 overflow-x-clip bg-black pl-[5vw] text-white",
        theme?.planet
          ? "grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)]"
          : "grid-cols-1",
        "max-[819px]:grid-cols-1 max-[399px]:w-full max-[399px]:max-w-full max-[399px]:px-[14px]",
        "[&_h2]:font-orbitron [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-[var(--accent)] [&_h2]:[font-variant-caps:small-caps] max-[399px]:[&_h2]:text-xl",
      ].join(" ")}
      style={{ "--accent": theme?.accent ?? "#cccccc" }}
    >
      <TwinklingStars count={600} />

      <div className="relative z-[2] min-w-0">
        <EventLandingContent
          title={event.title || event.name}
          subtitle={theme?.subtitle}
          teamSize={theme?.teamSize}
          eventDates={event.date}
          registrationDeadline={event.last_date_reg}
          actions={actions}
        />

        <div className="min-w-0 py-[60px] [&_a]:!text-[var(--accent)] [&_a]:underline [&_section]:mb-[60px] max-[399px]:py-8 max-[399px]:[&_section]:mb-9 max-[399px]:[&_p]:[overflow-wrap:anywhere] max-[399px]:[&_li]:[overflow-wrap:anywhere]">
          {children}
        </div>
      </div>

      {theme?.planet && (
        <aside
          className={[
            "relative z-[1] col-start-2 min-w-0 self-stretch pointer-events-none max-[819px]:hidden",
            needsOrbitRoom
              ? "w-[calc(100%_+_16vw)] -ml-[16vw]"
              : "w-full",
          ].join(" ")}
        >
          <div className="sticky top-0 h-screen supports-[height:100dvh]:h-[100dvh]">
            <div className="relative h-full w-full overflow-hidden">
              <EventPlanetCanvas
                eventName={theme.planet}
                className="absolute left-0 top-0 h-full w-[200%]"
                style={{ width: "200%", height: "100%" }}
                scale={1.2}
                interactive={false}
                showMoon={false}
                showRing={theme.planet.toLowerCase() !== "manthan"}
                transparent
                rotationSpeed={0.05}
              />
            </div>
          </div>
        </aside>
      )}
    </main>
  );
}

export default EventPage;
