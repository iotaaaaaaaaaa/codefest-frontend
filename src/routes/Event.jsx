import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import TeamRegistrationModal from "../components/TeamRegistrationModel.jsx";
import JoinTeamModal from "../components/JoinTeamModal.jsx";
import events from "../store/events.js";
import { useUser } from "../context/context.jsx";
import axios from "../utils/axiosInstance.js";
import Footer from "../components/Footer.jsx";
import EventPage from "../components/EventPage";

export const Event = () => {
  const { name } = useParams();
  const event = events.find(
    (item) => item.name.toLowerCase() === name?.toLowerCase()
  );
  const [isRegistrationModalOpen, setIsRegistrationModalOpen] = useState(false);
  const [isJoinTeamModalOpen, setIsJoinTeamModalOpen] = useState(false);
  const { isAuthenticated } = useUser();
  const [isMember, setIsMember] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [browser, setBrowser] = useState("");
  const [registrations_open, setRegistrations_open] = useState(false);
  const { user } = useUser();
  if (!event) {
    return <p>Event not found.</p>;
  }

  const hasEnded = new Date() > new Date(event.last_date_reg);

  function detectBrowser() {
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.includes("chrome") && !userAgent.includes("edg")) {
      return setBrowser("chrome");
    } else if (userAgent.includes("firefox")) {
      return setBrowser("firefox");
    }
    setBrowser("default");
  }

  useEffect(() => {
    async function getIsMember() {
      const res = await axios.get(`/event/is_member/${event.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setIsMember(res.data.isMember);
      if (res.data.isMember) {
        setTeamName(res.data.teamName);
      }
    }

    async function getEvent() {
      const res = await axios.get(`/event/${event.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setRegistrations_open(res.data.registrations_open);
    }

    detectBrowser();
    if (isAuthenticated) getIsMember();
    getEvent();
  }, []);

  const data = {
    "Detailed Description": event.description,
    Rules: event.rules,
    Scoring: event.scoring,
    ...(event.submission && { Submission: event.submission }),
    "How to register": event.howto,
    ...(event.prizes && { Prizes: event.prizes }),
  };

  return (
    <>
      <Navbar />

      <div
        className={
          browser === "firefox" ? "event-firefox" : "event-default"
        }
      >
        <EventPage
          event={event}
          actions={
            <div className="landing-actions">
              <div className="flex flex-wrap items-center mt-3 gap-3">
                {registrations_open && !hasEnded ? (
                  <>
                    {!isMember ? (
                      <>
                        <button
                          className="bg-[var(--accent)]-600 text-white p-3 font-bold rounded-lg hover:bg-[var(--accent)]-700"
                          onClick={() => {
                            if (!isAuthenticated)
                              return (window.location.href = "/login");

                            setIsRegistrationModalOpen(true);
                          }}
                        >
                          Register Now!
                        </button>

                        {event.max_members > 1 && (
                          <button
                            className="bg-[var(--accent)]-600 text-white p-3 font-bold rounded-lg hover:bg-[var(--accent)]-700"
                            onClick={() => {
                              if (!isAuthenticated)
                                return (window.location.href = "/login");

                              setIsJoinTeamModalOpen(true);
                            }}
                          >
                            Join Team
                          </button>
                        )}
                      </>
                    ) : (
                      <Link
                        to={`/myTeams#${teamName}`}
                        className="bg-[var(--accent)]-600 text-white p-3 font-bold rounded-lg"
                        onClick={() => setIsRegistrationModalOpen(true)}
                      >
                        My Team
                      </Link>
                    )}
                  </>
                ) : (
                  <span className="event-notice">
                    {hasEnded
                      ? "Registration Closed"
                      : `Registrations will begin ${event.id === "7" ? "on 3rd Jan 12pm" : "soon"
                      } !`}
                  </span>
                )}

                {user && user.role === "admin" && (
                  <a
                    href={`/event/teams/${event.id}`}
                    className="bg-[var(--accent)]-500 text-white p-3 rounded-lg font-bold"
                  >
                    View Teams
                  </a>
                )}
              </div>

              <div className="mt-5">
                <span className="event-notice">
                  All the information will be communicated{" "}
                  <a
                    href="https://discord.gg/St3q2sCn"
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-white"
                  >
                    here
                  </a>
                </span>
              </div>

              {event.registration_attention && (
                <div
                  className="mt-6 text-lg font-orbitron [font-variant-caps:small-caps]"
                  dangerouslySetInnerHTML={{
                    __html: event.registration_attention
                  }}
                />
              )}

              {event.unstop && (
                <div
                  className="mt-6 text-lg font-orbitron font-bold [font-variant-caps:small-caps]"
                  style={{ color: "var(--accent)" }}
                >
                  <p>
                    It is mandatory to register on{" "}
                    <a
                      href={event.unstop}
                      target="_blank"
                      rel="noreferrer"
                      className="underline text-white"
                    >
                      Unstop
                    </a>{" "}
                    too!
                  </p>
                </div>
              )}
            </div>
          }
        >
          {event.overview && (
            <section>
              <h2>Overview</h2>
              <div
                dangerouslySetInnerHTML={{
                  __html: event.overview
                }}
              />
            </section>
          )}

          {Object.entries(data).map(([key, value]) => (
            <section key={key}>
              <h2>{key}</h2>
              <div dangerouslySetInnerHTML={{ __html: value }} />
            </section>
          ))}

          {event.contact && (
            <section>
              <h2>Contact</h2>
              <p>{event.contact}</p>
            </section>
          )}
        </EventPage >
      </div >

      <Footer />

      <TeamRegistrationModal
        isOpen={isRegistrationModalOpen}
        onClose={() => setIsRegistrationModalOpen(false)}
        event={event}
      />

      <JoinTeamModal
        isOpen={isJoinTeamModalOpen}
        onClose={() => setIsJoinTeamModalOpen(false)}
      />
    </>
  );
}

export default Event;