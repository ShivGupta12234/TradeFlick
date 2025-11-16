import React from "react";
import { Link } from "react-router-dom";

const WATCHLIST = [
  { symbol: "AAPL", price: "$196.20", change: "+1.1%" },
  { symbol: "TSLA", price: "$238.40", change: "-0.7%" },
];

export default function WatchlistWidget() {
  return (
    <section className="card">
      <h2 className="section-title">Watchlist</h2>

      {WATCHLIST.length === 0 ? (
        <p className="muted">No stocks yet.</p>
      ) : (
        <div className="watchlist-grid">
          {WATCHLIST.map((s) => (
            <Link
              key={s.symbol}
              to={`/stock/${s.symbol}`}
              className="watch-item"
              style={{ textDecoration: "none", color: "inherit", display: "flex" }}
            >
              <div className="watch-left">
                <div className="watch-symbol">{s.symbol}</div>
              </div>
              <div className="watch-right">
                <div className="watch-price">{s.price}</div>
                <div className="watch-change">{s.change}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
