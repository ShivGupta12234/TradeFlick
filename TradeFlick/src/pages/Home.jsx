import React from "react";
import { useNavigate } from "react-router-dom";
import MarketOverview from "../components/MarketOverview";
import TodaysPicks from "../components/TodaysPicks";
import WatchlistWidget from "../components/WatchlistWidget";
import AlertsWidget from "../components/AlertsWidget";
import SearchBar from "../components/SearchBar";

export default function Home() {
  const navigate = useNavigate();

  const handleSearch = (q) => {
    if (!q) return;
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      {/* SearchBar directly under Navbar */}
      <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
        <div className="search-bar-container">
          <SearchBar onSubmit={handleSearch} />
        </div>

      </div>

      <div className="container">
        <h1 className="page-title">Dashboard</h1>

        <div className="grid-2col">
          <div className="col">
            <MarketOverview />
            <TodaysPicks />
          </div>

          <div className="col">
            <WatchlistWidget />
            <AlertsWidget />
          </div>
        </div>
      </div>
    </>
  );
}
