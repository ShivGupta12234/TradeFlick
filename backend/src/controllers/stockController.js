import stockDataService from "../services/stockDataService.js";
import analysisService from "../services/analysisService.js";

export const getStockPrice = async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const data = await stockDataService.getStockPrice(symbol.toUpperCase());
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const searchStocks = async (req, res, next) => {
  try {
    const { q } = req.query;

    // Mock search - replace with real API
    const allStocks = [
      { symbol: "AAPL", name: "Apple Inc." },
      { symbol: "TSLA", name: "Tesla Inc." },
      { symbol: "NVDA", name: "NVIDIA Corp." },
      { symbol: "MSFT", name: "Microsoft Corp." },
      { symbol: "GOOGL", name: "Alphabet Inc." },
    ];

    const results = allStocks.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q.toLowerCase()) ||
        s.name.toLowerCase().includes(q.toLowerCase())
    );

    const enriched = await Promise.all(
      results.map(async (stock) => ({
        ...stock,
        ...(await stockDataService.getStockPrice(stock.symbol)),
      }))
    );

    res.json(enriched);
  } catch (error) {
    next(error);
  }
};

export const getStockDetails = async (req, res, next) => {
  try {
    const { symbol } = req.params;
    const userId = req.user?.uid;

    const analysis = await analysisService.analyzeStock(
      symbol.toUpperCase(),
      userId
    );

    res.json(analysis);
  } catch (error) {
    next(error);
  }
};

export const getMarketOverview = async (req, res, next) => {
  try {
    const data = await stockDataService.getMarketOverview();
    res.json(data);
  } catch (error) {
    next(error);
  }
};
