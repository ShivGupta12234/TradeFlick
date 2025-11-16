import aiService from "./aiService.js";
import stockDataService from "./stockDataService.js";
import { db } from "../config/firebase.js";

class AnalysisService {
  async analyzeStock(symbol, userId = null) {
    try {
      // Get stock data
      const currentData = await stockDataService.getStockPrice(symbol);
      const historical = await stockDataService.getHistoricalData(symbol);
      const levels = await stockDataService.getSupportResistance(symbol);

      // AI prediction
      const prediction = await aiService.predictStockMovement(historical);

      // AI analysis
      const analysis = await aiService.generateStockAnalysis({
        symbol,
        price: currentData.price,
        trend: prediction.trend,
        volume: currentData.volume,
        support: `S1: ${levels.s1}, S2: ${levels.s2}`,
        resistance: `R1: ${levels.r1}, R2: ${levels.r2}`,
      });

      const result = {
        symbol,
        price: currentData.price,
        change: currentData.change,
        volume: currentData.volume,
        prediction: prediction.prediction,
        confidence: prediction.confidence,
        analysis: analysis,
        levels,
        timestamp: new Date().toISOString(),
      };

      // Save to Firestore if userId provided
      if (userId) {
        await db.collection("analyses").add({
          ...result,
          userId,
          createdAt: new Date(),
        });
      }

      return result;
    } catch (error) {
      console.error("Analysis error:", error);
      throw new Error("Failed to analyze stock");
    }
  }

  async getTodaysPicks(userId = null) {
    try {
      const symbols = ["AAPL", "TSLA", "NVDA", "MSFT", "GOOGL"];
      const picks = [];

      for (const symbol of symbols.slice(0, 3)) {
        const analysis = await this.analyzeStock(symbol, userId);
        picks.push(analysis);
      }

      return picks.sort(
        (a, b) => parseFloat(b.confidence) - parseFloat(a.confidence)
      );
    } catch (error) {
      console.error("Picks error:", error);
      throw new Error("Failed to get today's picks");
    }
  }
}

export default new AnalysisService();
