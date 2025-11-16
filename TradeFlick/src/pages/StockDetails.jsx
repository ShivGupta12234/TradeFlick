import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { HiArrowLeft } from "react-icons/hi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { stockAPI } from "../lib/api";

const generatePriceData = (basePrice) => {
  const data = [];
  for (let i = 0; i < 44; i++) {
    data.push({
      day: i,
      price: basePrice + (Math.random() - 0.5) * 20,
    });
  }
  return data;
};

export default function StockDetail() {
  const { symbol = "" } = useParams();
  const [stock, setStock] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        setLoading(true);
        const data = await stockAPI.getDetails(symbol.toUpperCase());
        setStock(data);
        setChartData(generatePriceData(data.price));
      } catch (err) {
        console.error("Failed to fetch stock:", err);
        const mockData = {
          AAPL: {
            symbol: "AAPL",
            name: "Apple Inc.",
            price: 196.2,
            change: 1.1,
            levels: { s1: "192", s2: "189", r1: "198", r2: "201" },
            analysis:
              "Short-term uptrend intact; pullback to S1 likely to find buyers.",
          },
          TSLA: {
            symbol: "TSLA",
            name: "Tesla Inc.",
            price: 238.4,
            change: -0.7,
            levels: { s1: "230", s2: "221", r1: "246", r2: "255" },
            analysis:
              "Range-bound; watch break over R1 for momentum continuation.",
          },
          NVDA: {
            symbol: "NVDA",
            name: "NVIDIA Corp.",
            price: 475.9,
            change: 0.4,
            levels: { s1: "462", s2: "450", r1: "485", r2: "498" },
            analysis: "Higher lows; buyers defending S1; momentum moderate.",
          },
        };
        const fallback = mockData[symbol.toUpperCase()];
        if (fallback) {
          setStock(fallback);
          setChartData(generatePriceData(fallback.price));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStock();
  }, [symbol]);

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!stock) {
    return (
      <div className="container">
        <Link to="/home" className="muted">
          ← Back
        </Link>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="section-title">Not found</div>
          <p className="muted">
            No data for "{symbol}". Try AAPL, TSLA, or NVDA.
          </p>
        </div>
      </div>
    );
  }

  const changeColor = stock.change >= 0 ? "#22c55e" : "#ef4444";

  return (
    <div className="container">
      <Link
        to="/home"
        className="back-btn"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 12px",
          borderRadius: 8,
          color: "black",
          textDecoration: "none",
          fontSize: 14,
          background: "white",
          border: "1px solid #2a2d33",
        }}
      >
        <HiArrowLeft size={16} />
        Back
      </Link>

      {/* Header */}
      <div className="card" style={{ marginTop: 12 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <div>
            <h1 style={{ margin: 0 }}>{stock.symbol}</h1>
            <div className="muted">{stock.name}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 700 }}>${stock.price}</div>
            <div style={{ color: changeColor, fontSize: 14 }}>
              {stock.change >= 0 ? "+" : ""}
              {stock.change}%
            </div>
          </div>
        </div>
      </div>

      {/* Support/Resistance Levels */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-title">Support / Resistance</div>
        <div className="stats-row">
          <div className="stat">
            <div className="stat-label">S1</div>
            <div className="stat-value">{stock.levels?.s1 || "—"}</div>
          </div>
          <div className="stat">
            <div className="stat-label">S2</div>
            <div className="stat-value">{stock.levels?.s2 || "—"}</div>
          </div>
          <div className="stat">
            <div className="stat-label">R1</div>
            <div className="stat-value">{stock.levels?.r1 || "—"}</div>
          </div>
          <div className="stat">
            <div className="stat-label">R2</div>
            <div className="stat-value">{stock.levels?.r2 || "—"}</div>
          </div>
        </div>
      </div>

      {/* Momentum */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-title">Momentum</div>
        <p className="muted" style={{ margin: 0 }}>
          {stock.analysis || "Analysis pending..."}
        </p>
      </div>

      {/* Price Chart */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-title">Price Chart (44-day trend)</div>
        <div style={{ height: 300, marginTop: 16 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis
                dataKey="day"
                stroke="#9ca3af"
                label={{ value: "Days", position: "insideBottom", offset: -5 }}
              />
              <YAxis
                stroke="#9ca3af"
                label={{
                  value: "Price ($)",
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                }}
                formatter={(value) => [`$${value.toFixed(2)}`, "Price"]}
              />
              <Line
                type="monotone"
                dataKey="price"
                stroke="#3b8c75"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
