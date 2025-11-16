import React, { useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";

const MOCK_STOCKS = [
  { symbol: "AAPL", name: "Apple Inc.", price: "$196.20", change: "+1.1%" },
  { symbol: "TSLA", name: "Tesla Inc.", price: "$238.40", change: "-0.7%" },
  { symbol: "NVDA", name: "NVIDIA Corp.", price: "$475.90", change: "+0.4%" },
  { symbol: "MSFT", name: "Microsoft Corp.", price: "$411.10", change: "+0.3%" },
];

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = (params.get("q") || "").toLowerCase();

  const results = useMemo(() => {
    if (!q) return [];
    return MOCK_STOCKS.filter((s) =>
      s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [q]);

  return (
    <div className="container">
      <h1 className="page-title">Results {q && `for “${q}”`}</h1>

      {results.length === 0 ? (
        <div className="card">
          <p className="muted">No matches. Try another query.</p>
        </div>
      ) : (
        <div className="grid" style={{ gap: 12 }}>
          {results.map((s) => (
            <Link
              key={s.symbol}
              to={`/stock/${s.symbol}`}
              className="card"
              style={{ textDecoration: "none", color: "inherit", display: "block" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div className="section-title" style={{ margin: 0 }}>{s.symbol}</div>
                  <div className="muted">{s.name}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div>{s.price}</div>
                  <div className="muted">{s.change}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
