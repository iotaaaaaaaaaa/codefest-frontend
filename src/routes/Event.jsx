import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import TeamRegistrationModal from "../components/TeamRegistrationModel.jsx";
import JoinTeamModal from "../components/JoinTeamModal.jsx";
import events from "../store/events.js";
import { useUser } from "../context/context.jsx";
import Footer from "../components/Footer.jsx";
import EventPage from "../components/EventPage";

const BUTTON =
  "bg-[var(--accent)] text-white px-4 py-3 font-bold rounded-lg hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

const PREVIEW_MODES = [
  "open",
  "member",
  "closed",
  "ended",
  "loading",
  "error",
];

export const Event = () => {
  const { name } = useParams();
  const { isAuthenticated, user } = useUser();
  const [modal, setModal] = useState(null);

  const event = events.find(
    (item) => item.name?.toLowerCase() === name?.toLowerCase()
  );

  const searchParams = new URLSearchParams(window.location.search);
  const requestedPreview = import.meta.env.DEV
    ? searchParams.get("preview")
    : null;
  const previewMode = PREVIEW_MODES.includes(requestedPreview);

  if (!event) {
    return (
      <>
        <Navbar />
        <main className="bg-[#140C27] p-6 text-center font-mono">
          <p role="status">Event not found.</p>
          <Link to="/events" className="text-white-400 underline">
            Browse events
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  const hasEnded = previewMode
    ? requestedPreview === "ended"
    : Date.now() > new Date(event.last_date_reg).getTime();

  const registrationsOpen =
    previewMode &&
    (requestedPreview === "open" || requestedPreview === "member");

  const isMember = previewMode && requestedPreview === "member";
  const isLoading = previewMode && requestedPreview === "loading";
  const hasError = previewMode && requestedPreview === "error";

  function openRegistration(type) {
    if (!isAuthenticated) {
      window.location.href = "/login";
      return;
    }

    setModal(type);
  }

  let statusText;

  if (isLoading) {
    statusText = "Checking registration…";
  } else if (hasError) {
    statusText = "Unable to load event registration";
  } else if (!registrationsOpen) {
    statusText = hasEnded
      ? "Registration Closed"
      : `Registrations will begin ${
          event.id === "7" ? "on 3rd Jan 12pm" : "soon"
        }!`;
  }

  const data = {
    "Detailed Description": event.description,
    Rules: event.rules,
    Scoring: event.scoring,
    ...(event.submission && { Submission: event.submission }),
    "How to register": event.howto,
    ...(event.prizes && { Prizes: event.prizes }),
  };

  const actions = (
    <div className="landing-actions">
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {statusText && (
          <span role="status" className="event-notice">
            {statusText}
          </span>
        )}

        {registrationsOpen && !hasEnded && !isMember && (
          <>
            <button
              type="button"
              className={BUTTON}
              onClick={() => openRegistration("create")}
            >
              Register Now!
            </button>

            {event.max_members > 1 && (
              <button
                type="button"
                className={BUTTON}
                onClick={() => openRegistration("join")}
              >
                Join Team
              </button>
            )}
          </>
        )}

        {isMember && (
          <Link to="/myTeams" className={BUTTON}>
            My Team
          </Link>
        )}

        {user?.role === "admin" && (
          <Link to={`/event/teams/${event.id}`} className={BUTTON}>
            View Teams
          </Link>
        )}
      </div>

      <div className="mt-5">
        <span className="event-notice">
          All the information will be communicated{" "}
          <a
            href="https://discord.gg/St3q2sCn"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-white"
          >
            here
          </a>
        </span>
      </div>

      {event.registration_attention && (
        <div
          className="event-registration-attention mt-6 text-lg font-orbitron [font-variant-caps:small-caps]"
          dangerouslySetInnerHTML={{
            __html: event.registration_attention,
          }}
        />
      )}

      {event.unstop && (
        <p
          className="event-accent-copy mt-6 text-lg font-orbitron font-bold [font-variant-caps:small-caps]"
          style={{ color: "var(--accent)" }}
        >
          It is mandatory to register on{" "}
          <a
            href={event.unstop}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-white"
          >
            Unstop
          </a>{" "}
          too!
        </p>
      )}
    </div>
  );

  return (
    <>
      <Navbar />

      <EventPage event={event} actions={actions}>
        {event.overview && (
          <section>
            <h2>Overview</h2>
            <div dangerouslySetInnerHTML={{ __html: event.overview }} />
          </section>
        )}

        {Object.entries(data).map(([title, html]) => (
          <section key={title}>
            <h2>{title}</h2>
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </section>
        ))}

        {event.contact && (
          <section>
            <h2>Contact</h2>
            <p>{event.contact}</p>
          </section>
        )}
      </EventPage>

      <Footer />

      {modal === "create" && (
        <TeamRegistrationModal
          isOpen
          onClose={() => setModal(null)}
          event={event}
        />
      )}

      {modal === "join" && (
        <JoinTeamModal
          isOpen
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
};

export default Event;