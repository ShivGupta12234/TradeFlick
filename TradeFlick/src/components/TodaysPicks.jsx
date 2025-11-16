import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { analysisAPI } from "../lib/api";

// Fallback mock data in case API fails
const FALLBACK_PICKS = [
  { symbol: "AAPL", name: "Apple Inc.", note: "Likely to Rise", prob: "68%" },
  { symbol: "TSLA", name: "Tesla Inc.", note: "Range-bound", prob: "54%" },
  { symbol: "NVDA", name: "NVIDIA Corp.", note: "Uptrend", prob: "61%" },
];

export default function TodaysPicks() {
  const [picks, setPicks] = useState(FALLBACK_PICKS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch picks from API
    const fetchPicks = async () => {
      try {
        setLoading(true);
        const data = await analysisAPI.getTodaysPicks();

        // Transform API response to match expected format
        const formattedPicks = data.map((pick) => ({
          symbol: pick.symbol,
          name: pick.symbol, // You can add a name lookup service later
          note:
            pick.prediction ||
            pick.analysis?.slice(0, 50) ||
            "Analysis pending",
          prob: pick.confidence || "50%",
        }));

        setPicks(formattedPicks);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch picks:", err);
        setError("Using cached data");
        // Keep fallback data on error
      } finally {
        setLoading(false);
      }
    };

    fetchPicks();
  }, []);

  return (
    <section className="card">
      <h2 className="section-title">
        Today's Picks
        {loading && (
          <span
            className="muted"
            style={{ fontSize: "14px", marginLeft: "8px" }}
          >
            (Loading...)
          </span>
        )}
        {error && (
          <span
            className="muted"
            style={{ fontSize: "14px", marginLeft: "8px" }}
          >
            ({error})
          </span>
        )}
      </h2>

      <div className="picks-grid">
        {picks.map((s) => (
          <Link
            key={s.symbol}
            to={`/stock/${s.symbol}`}
            className="stock-card"
            style={{
              textDecoration: "none",
              color: "inherit",
              display: "block",
            }}
          >
            <div className="stock-row">
              <div className="stock-title">
                <div className="stock-symbol">{s.symbol}</div>
                <div className="stock-name">{s.name}</div>
              </div>
              <div className="stock-prob">{s.prob}</div>
            </div>
            <div className="stock-note">{s.note}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
