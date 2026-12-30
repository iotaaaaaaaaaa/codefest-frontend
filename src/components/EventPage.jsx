// import { Planet } from "../planets/index";
import { eventThemes } from "../store/eventThemes";
import EventLandingContent from "./EventLandingContent";
import "./EventPage.css";
import { useMemo } from "react";
import TwinklingStars from "./TwinklingStars";
import EventPlanetCanvas from "./eventsSpace/EventPlanetCanvas";

function EventPage({ event, actions, children }) {
  const theme = eventThemes[event.name.toLowerCase()];
  const needsOrbitRoom =
    Boolean(theme?.planet) &&
    theme.planet.toLowerCase() !== "arithmetica";

  return (
    <main
      className={`event-page ${theme?.planet ? "" : "no-planet"}`}
      style={{ "--accent": theme?.accent ?? "#cccccc" }}
    >
      <TwinklingStars count={600} />
      <div className="page-content">
        <EventLandingContent
          title={event.title || event.name}
          subtitle={theme?.subtitle}
          teamSize={theme?.teamSize}
          eventDates={event.date}
          registrationDeadline={event.last_date_reg}
          actions={actions}
        />

        <div className="event-details">
          {children}
        </div>
      </div>

      {theme?.planet && (
        <aside
          className={`planet-column ${needsOrbitRoom ? "planet-column--wide" : ""
            }`}
        >
          <div className="planet-sticky">
            <div className="planet-window">
              <EventPlanetCanvas
                eventName={theme.planet}
                className="event-planet-canvas"
                style={{ width: "200%", height: "100%" }}
                scale={1.2}
                interactive={false}
                showMoon = {false}
                transparent
              />
            </div>
          </div>
        </aside>
      )}
    </main>
  );
}

export default EventPage;