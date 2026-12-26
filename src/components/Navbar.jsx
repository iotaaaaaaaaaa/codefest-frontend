import React from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import LogoutButton from "../components/LogoutButton";
import { useUser } from "../context/context";
import "./Navbar.css";

function Navbar() {
  const { isAuthenticated } = useUser();
  const navigate = useNavigate();

  const onOpenProfile = () => {
    navigate(isAuthenticated ? "/myTeams" : "/login");
  };

  return (
    <>
    <header className="top-bar">
      <RouterLink
        to="/"
        className="top-left-logo"
        aria-label="Codefest '27 Home"
      >
        <svg
          width="24"
          height="18"
          viewBox="0 0 200 140"
          fill="none"
          className="top-left-logo-mark"
          aria-hidden="true"
        >
          <path
            d="M66 18 L8 64 L66 112"
            stroke="#fafafa"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M114 6 L86 122"
            stroke="#fafafa"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M132 4 L156 46 L200 56 L170 90 L178 132 L136 108 L110 118 Z"
            fill="#fafafa"
          />
        </svg>
        <span className="top-left-logo-text">CODEFEST</span>
        <span className="top-left-logo-yr">&apos;27</span>
      </RouterLink>

      {/* Static star-inspired navbar */}
      <div className="star-nav-wrap">
        <svg
          className="star-nav-cap star-nav-left-cap"
          width="42"
          height="44"
          viewBox="0 0 42 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M21.1 6 L2.6 20.7 L21.1 36.1"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M42 0.5 L36.5 0.5 L27.5 43.5 L42 43.5 Z"
            fill="rgba(14, 14, 18, 0.94)"
          />
          <line
            x1="36.5"
            y1="0.5"
            x2="42"
            y2="0.5"
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="1"
          />
          <line
            x1="27.5"
            y1="43.5"
            x2="42"
            y2="43.5"
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="1"
          />
          <line
            x1="36.5"
            y1="1.5"
            x2="27.5"
            y2="42.5"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        <div className="star-nav-middle">
          <nav className="ship-nav-links" aria-label="Primary navigation">
            <RouterLink to="/" className="ship-nav-link">
              HOME
            </RouterLink>
            <RouterLink to="/events" className="ship-nav-link is-active">
              EVENTS
            </RouterLink>
            <RouterLink to="/CA" className="ship-nav-link">
              CA
            </RouterLink>

            {isAuthenticated ? (
              <>
                <RouterLink to="/myTeams" className="ship-nav-link">
                  MY TEAMS
                </RouterLink>
                <LogoutButton />
              </>
            ) : (
              <RouterLink to="/login" className="ship-nav-link">
                LOGIN
              </RouterLink>
            )}
          </nav>
        </div>

        <svg
          className="star-nav-cap star-nav-right-cap"
          width="52"
          height="44"
          viewBox="0 0 52 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 0.5 L15 0.5 L6 43.5 L0 43.5 Z"
            fill="rgba(14, 14, 18, 0.94)"
          />
          <line
            x1="0"
            y1="0.5"
            x2="15"
            y2="0.5"
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="43.5"
            x2="6"
            y2="43.5"
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth="1"
          />
          <line
            x1="15"
            y1="1.5"
            x2="6"
            y2="42.5"
            stroke="rgba(255, 255, 255, 0.4)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M20.5 1.5 L28.2 15 L42.3 18.2 L32.7 29 L35.3 42.5 L21.8 34.8 L13.5 38 Z"
            fill="rgba(255, 255, 255, 0.36)"
            stroke="rgba(255, 255, 255, 0.42)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <button
        type="button"
        className="profile-circle-btn"
        aria-label="Open profile"
        onClick={onOpenProfile}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="8"
            r="3.4"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M4.5 19.5L7 14.5H17L19.5 19.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      </button>
    </header>

    <div className="h-16" aria-hidden="true" />
    </>
  );
}

export default Navbar;