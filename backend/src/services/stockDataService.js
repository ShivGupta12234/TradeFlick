import axios from "axios";

class StockDataService {
  // Mock data for development - replace with real API (Alpha Vantage, Yahoo Finance, etc.)
  async getStockPrice(symbol) {
    // Simulated stock data
    const mockData = {
      AAPL: { price: 196.2, change: 1.1, volume: "52.3M" },
      TSLA: { price: 238.4, change: -0.7, volume: "110.5M" },
      NVDA: { price: 475.9, change: 0.4, volume: "45.2M" },
      MSFT: { price: 411.1, change: 0.3, volume: "23.1M" },
    };

    return mockData[symbol] || { price: 0, change: 0, volume: "0" };
  }

  async getHistoricalData(symbol, days = 44) {
    // Generate mock historical data
    const currentPrice = (await this.getStockPrice(symbol)).price;
    const historical = [];

    for (let i = days; i >= 0; i--) {
      const variance = (Math.random() - 0.5) * 10;
      historical.push(currentPrice + variance);
    }

    return historical;
  }

  async getSupportResistance(symbol) {
    const price = (await this.getStockPrice(symbol)).price;

    return {
      s1: (price * 0.98).toFixed(2),
      s2: (price * 0.96).toFixed(2),
      r1: (price * 1.02).toFixed(2),
      r2: (price * 1.04).toFixed(2),
    };
  }

  async getMarketOverview() {
    return {
      advancers: 1547,
      decliners: 1123,
      volume: "8.2B",
      indices: {
        SPY: { value: 457.32, change: 0.5 },
        QQQ: { value: 389.45, change: 0.8 },
        DIA: { value: 369.12, change: 0.3 },
      },
    };
  }
}

export default new StockDataService();
