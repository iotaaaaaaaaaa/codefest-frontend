import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import TeamRegistrationModal from "../components/TeamRegistrationModel.jsx";
import JoinTeamModal from "../components/JoinTeamModal.jsx";
import events from "../store/events.js";
import { useUser } from "../context/context.jsx";
import axios from "../utils/axiosInstance.js";
import { getTeamCardId } from "../utils/teamCardId.js";
import Footer from "../components/Footer.jsx";
import EventPage from "../components/EventPage";

const deadlineFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const BUTTON =
  "bg-[var(--accent)] text-white px-4 py-3 font-bold rounded-lg hover:brightness-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

const NOTICE =
  "event-notice inline-block max-w-full rounded-xl border-2 border-[var(--accent)] bg-[#080808] px-4 py-2 font-orbitron [font-variant-caps:small-caps] shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_20%,transparent)] max-[399px]:px-2.5";

export const Event = () => {
  const { name } = useParams();
  const event = events.find((item) => item.name === name);
  const eventId = event?.id;
  const { isAuthenticated, user } = useUser();
  const signedIn = isAuthenticated === true;
  const authPending = isAuthenticated == null && user === null;
  const [attempt, setAttempt] = useState(0);
  const [registration, setRegistration] = useState(null);
  const [modal, setModal] = useState(null);
  const [, refreshDeadline] = useState(0);

  const requestKey = JSON.stringify([
    eventId,
    user?._id,
    signedIn,
    authPending,
    attempt,
  ]);
  const current = registration?.key === requestKey ? registration : null;
  const deadline = current?.event?.deadline;
  const isOpen =
    current?.event?.registrations_open === true && Date.now() < deadline;

  useEffect(() => {
    setRegistration({ key: requestKey });
    setModal(null);
    if (!eventId) return;

    let active = true;
    function updateRegistration(fields) {
      if (!active) return;
      setRegistration((previous) => ({
        ...(previous?.key === requestKey && previous),
        key: requestKey,
        ...fields,
      }));
    }

    async function loadEvent() {
      try {
        const { data } = await axios.get(`/event/${eventId}`, {
          suppressErrorToast: true,
        });
        if (data?.eventId !== eventId) {
          updateRegistration({ eventStatus: "unavailable" });
          return;
        }

        const parsedDeadline = Date.parse(data.eventDeadline);
        if (
          !Number.isFinite(parsedDeadline) ||
          typeof data.registrations_open !== "boolean"
        ) {
          updateRegistration({ eventStatus: "error" });
          return;
        }

        updateRegistration({
          eventStatus: "ready",
          event: { ...data, deadline: parsedDeadline },
        });
      } catch (error) {
        updateRegistration({
          eventStatus:
            error.response?.status === 404 ? "unavailable" : "error",
        });
      }
    }

    async function loadMembership() {
      try {
        const { data } = await axios.get(`/event/is_member/${eventId}`, {
          suppressErrorToast: true,
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        if (data?.isMember === true && typeof data.teamName === "string") {
          updateRegistration({
            membershipStatus: "member",
            teamName: data.teamName,
          });
        } else if (data?.isMember === false) {
          updateRegistration({ membershipStatus: "nonmember" });
        } else {
          updateRegistration({ membershipStatus: "error" });
        }
      } catch {
        updateRegistration({ membershipStatus: "error" });
      }
    }

    loadEvent();
    if (signedIn) loadMembership();
    return () => {
      active = false;
    };
  }, [event, eventId, requestKey, signedIn]);

  useEffect(() => {
    if (!isOpen) return;

    let timer;
    function watchDeadline() {
      const remaining = deadline - Date.now();
      if (remaining <= 0) {
        refreshDeadline((count) => count + 1);
        return;
      }
      timer = setTimeout(watchDeadline, Math.min(remaining, 2_147_483_647));
    }

    watchDeadline();
    return () => clearTimeout(timer);
  }, [deadline, isOpen]);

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

  function openRegistration(type) {
    if (!signedIn) {
      window.location.href = "/login";
      return;
    }
    setModal({ key: requestKey, type });
  }

  const eventReady = current?.eventStatus === "ready";
  const membershipStatus = current?.membershipStatus;
  const canRegister =
    eventReady &&
    isOpen &&
    !authPending &&
    (!signedIn || membershipStatus === "nonmember");
  const isMember = signedIn && membershipStatus === "member";
  const showJoin = canRegister && current.event.maxMembers > 1;
  const activeModal =
    canRegister && modal?.key === requestKey ? modal.type : null;
  const eventError = current?.eventStatus === "error";
  const membershipError = signedIn && membershipStatus === "error";
  let statusText;

  if (current?.eventStatus === "unavailable") {
    statusText = "Event unavailable";
  } else if (eventError) {
    statusText = "Unable to load event registration";
  } else if (!eventReady) {
    statusText = "Loading event registration…";
  } else if (membershipError) {
    statusText = "Unable to check team membership";
  } else if (authPending || (signedIn && !membershipStatus)) {
    statusText = "Checking team membership…";
  } else if (!isOpen) {
    statusText = "Registration Closed";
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
          <span role="status" className={NOTICE}>
            {statusText}
          </span>
        )}

        {(eventError || (eventReady && membershipError)) && (
          <button
            type="button"
            className={BUTTON}
            onClick={() => setAttempt((count) => count + 1)}
          >
            Retry
          </button>
        )}

        {canRegister && (
          <button
            type="button"
            className={BUTTON}
            onClick={() => openRegistration("create")}
          >
            Register Now!
          </button>
        )}

        {showJoin && (
          <button
            type="button"
            className={BUTTON}
            onClick={() => openRegistration("join")}
          >
            Join Team
          </button>
        )}

        {isMember && (
          <Link
            to={`/myTeams#${getTeamCardId(eventId, current.teamName)}`}
            className={BUTTON}
          >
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
        <span className={NOTICE}>
          All the information will be communicated{" "}
          <a
            href="https://discord.gg/St3q2sCn"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[var(--accent)]"
          >
            here
          </a>
        </span>
      </div>

      {event.registration_attention && (
        <div
          className="event-registration-attention mt-6 text-lg font-orbitron text-[var(--accent)] [font-variant-caps:small-caps] [&_a]:!text-white [&_a]:underline"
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

      <EventPage
        event={{
          ...event,
          last_date_reg: eventReady
            ? `${deadlineFormat.format(deadline)} IST`
            : event.last_date_reg,
        }}
        actions={actions}
      >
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

      {activeModal === "create" && (
        <TeamRegistrationModal
          key={requestKey}
          isOpen
          onClose={() => setModal(null)}
          event={event}
        />
      )}

      {activeModal === "join" && showJoin && (
        <JoinTeamModal
          key={requestKey}
          isOpen
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
};

export default Event;
