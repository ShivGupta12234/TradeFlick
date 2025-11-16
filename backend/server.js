import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Mock data
const MOCK_STOCKS = {
  AAPL: {
    symbol: "AAPL",
    name: "Apple Inc.",
    price: 196.2,
    change: 1.1,
    volume: "52.3M",
  },
  TSLA: {
    symbol: "TSLA",
    name: "Tesla Inc.",
    price: 238.4,
    change: -0.7,
    volume: "110.5M",
  },
  NVDA: {
    symbol: "NVDA",
    name: "NVIDIA Corp.",
    price: 475.9,
    change: 0.4,
    volume: "45.2M",
  },
  MSFT: {
    symbol: "MSFT",
    name: "Microsoft Corp.",
    price: 411.1,
    change: 0.3,
    volume: "23.1M",
  },
  GOOGL: {
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    price: 142.5,
    change: 0.8,
    volume: "28.7M",
  },
};

// Routes
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    message: "TradeFlick API is running!",
  });
});

// Get market overview
app.get("/api/stocks/market-overview", (req, res) => {
  res.json({
    advancers: 1547,
    decliners: 1123,
    volume: "8.2B",
  });
});

// Search stocks
app.get("/api/stocks/search", (req, res) => {
  const query = (req.query.q || "").toLowerCase();

  const allStocks = Object.values(MOCK_STOCKS).map((s) => ({
    symbol: s.symbol,
    name: s.name,
    price: `$${s.price}`,
    change: `${s.change >= 0 ? "+" : ""}${s.change}%`,
  }));

  const results = allStocks.filter(
    (s) =>
      s.symbol.toLowerCase().includes(query) ||
      s.name.toLowerCase().includes(query)
  );

  res.json(results);
});

// Get stock details
app.get("/api/stocks/:symbol", (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const stock = MOCK_STOCKS[symbol];

  if (!stock) {
    return res.status(404).json({ error: "Stock not found" });
  }

  const price = stock.price;
  res.json({
    symbol: stock.symbol,
    name: stock.name,
    price: price,
    change: stock.change,
    volume: stock.volume,
    levels: {
      s1: (price * 0.98).toFixed(2),
      s2: (price * 0.96).toFixed(2),
      r1: (price * 1.02).toFixed(2),
      r2: (price * 1.04).toFixed(2),
    },
    prediction: stock.change > 0 ? "Rise" : "Fall",
    confidence: `${(50 + Math.random() * 30).toFixed(1)}%`,
    analysis: `Based on 44-day trend analysis, ${stock.symbol} shows ${
      stock.change > 0 ? "positive" : "negative"
    } momentum. Current support levels are strong.`,
  });
});

// Get today's picks
app.get("/api/analysis/picks", async (req, res) => {
  const picks = ["AAPL", "NVDA", "MSFT"].map((symbol) => {
    const stock = MOCK_STOCKS[symbol];
    return {
      symbol: stock.symbol,
      name: stock.name,
      prediction: stock.change > 0 ? "Rise" : "Neutral",
      confidence: `${(50 + Math.random() * 30).toFixed(1)}%`,
      analysis: `AI predicts ${
        stock.change > 0 ? "upward" : "stable"
      } movement`,
      price: stock.price,
      change: stock.change,
    };
  });

  res.json(picks);
});

// Get alerts
app.get("/api/alerts", (req, res) => {
  res.json([
    {
      id: "1",
      symbol: "AAPL",
      rule: "Crosses > $200",
      note: "Momentum + news",
      active: true,
    },
    {
      id: "2",
      symbol: "TSLA",
      rule: "Falls < $225",
      note: "Re-test S1",
      active: true,
    },
  ]);
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`
    TradeFlick Backend Running      
    http://localhost:${PORT}`);
});
