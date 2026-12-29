import { Planet } from "../planets/index";
import { eventThemes } from "../store/eventThemes";
import EventLandingContent from "./EventLandingContent";
import "./EventPage.css";
import { useMemo } from "react";
import TwinklingStars from "./TwinklingStars";

function EventPage({ event, actions, children }) {
  const theme = eventThemes[event.name.toLowerCase()];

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
        <aside className="planet-column">
          <div className="planet-sticky">
            <div className="planet-window">
              <Planet
                body={theme.planet}
                animated
                interactive={false}
                className="globe"
              />
            </div>
          </div>
        </aside>
      )}
    </main>
  );
}

export default EventPage;