import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { stockAPI } from "../lib/api";

// Mock chart data
const generateMockData = () => {
  const data = [];
  const baseValue = 450;
  for (let i = 0; i < 30; i++) {
    data.push({
      day: i,
      value: baseValue + Math.random() * 20 - 10,
    });
  }
  return data;
};

export default function MarketOverview() {
  const [overview, setOverview] = useState({
    advancers: "—",
    decliners: "—",
    volume: "—",
  });
  const [chartData] = useState(generateMockData());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        const data = await stockAPI.getMarketOverview();
        setOverview({
          advancers: data.advancers || "—",
          decliners: data.decliners || "—",
          volume: data.volume || "—",
        });
      } catch (err) {
        console.error("Failed to fetch market overview:", err);
        // Use fallback data
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  return (
    <section className="card">
      <h2 className="section-title">Market Overview</h2>

      {/* Chart */}
      <div style={{ height: 220, marginBottom: 12 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="day" stroke="#9ca3af" style={{ fontSize: 12 }} />
            <YAxis stroke="#9ca3af" style={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 8,
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#3b8c75"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat">
          <div className="stat-label">Advancers</div>
          <div className="stat-value">{overview.advancers}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Decliners</div>
          <div className="stat-value">{overview.decliners}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Volume</div>
          <div className="stat-value">{overview.volume}</div>
        </div>
      </div>
    </section>
  );
}
