import React from "react";

const ALERTS = [
  { symbol: "AAPL", rule: "Crosses > $200", note: "Momentum + news" },
  { symbol: "TSLA", rule: "Falls < $225",  note: "Re-test S1" },
];

export default function AlertsWidget() {
  return (
    <section className="card">
      <h2 className="section-title">Alerts</h2>

      {ALERTS.length === 0 ? (
        <p className="muted">No alerts yet.</p>
      ) : (
        <div className="alerts-grid">
          {ALERTS.map((a, i) => (
            <div key={i} className="alert-item">
              <div className="alert-left">
                <div className="alert-symbol">{a.symbol}</div>
                <div className="alert-rule">{a.rule}</div>
              </div>
              <div className="alert-note">{a.note}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
