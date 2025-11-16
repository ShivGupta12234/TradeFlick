import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { HiTrendingUp } from "react-icons/hi";
import { useUI } from "../contexts/UIContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isLanding = pathname === "/";
  const { openAuth } = useUI();
  const { user, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      navigate("/", { replace: true });
    } finally {
      setBusy(false);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontWeight: 700,
            fontSize: "1.25rem",
            textDecoration: "none",
            color: "#0F766E",
          }}
        >
          <HiTrendingUp size={24} />
          <span>TradeFlick</span>
        </Link>
      </div>

      <div
        className="navbar-links"
        style={{ display: "flex", gap: 16, alignItems: "center" }}
      >
        {/* Show DASHBOARD on all pages except landing */}
        {!isLanding && <Link to="/home">DASHBOARD</Link>}

        {user ? (
          // LOGGED IN → DASHBOARD + PROFILE + LOGOUT
          <>
            {isLanding && <Link to="/home">DASHBOARD</Link>}
            <Link to="/profile">PROFILE</Link>

            <button
              className="link-like"
              onClick={handleLogout}
              disabled={busy}
            >
              {busy ? "Logging out…" : "LOGOUT"}
            </button>
          </>
        ) : (
          // LOGGED OUT → SIGNUP + LOGIN
          <>
            <button className="link-like" onClick={() => openAuth("signup")}>
              SIGNUP
            </button>
            <button className="link-like" onClick={() => openAuth("login")}>
              LOGIN
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
