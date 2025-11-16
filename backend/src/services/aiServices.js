import axios from "axios";
import { HF_CONFIG } from "../config/huggingface.js";

class AIService {
  constructor() {
    this.apiKey = HF_CONFIG.apiKey;
    this.baseUrl = HF_CONFIG.baseUrl;
  }

  async query(model, data, retries = 3) {
    const url = `${this.baseUrl}/${model}`;

    for (let i = 0; i < retries; i++) {
      try {
        const response = await axios.post(url, data, {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        });
        return response.data;
      } catch (error) {
        if (error.response?.status === 503 && i < retries - 1) {
          // Model is loading, wait and retry
          await new Promise((resolve) => setTimeout(resolve, 5000));
          continue;
        }
        throw error;
      }
    }
  }

  async analyzeStockSentiment(stockSymbol, newsText) {
    try {
      const result = await this.query(HF_CONFIG.models.sentiment, {
        inputs: `${stockSymbol}: ${newsText}`,
      });
      return result[0];
    } catch (error) {
      console.error("Sentiment analysis error:", error);
      return { label: "neutral", score: 0.5 };
    }
  }

  async generateStockAnalysis(stockData) {
    try {
      const prompt = `Analyze this stock data and provide a brief trading recommendation:
Symbol: ${stockData.symbol}
Current Price: ${stockData.price}
44-day trend: ${stockData.trend}
Volume: ${stockData.volume}
Support levels: ${stockData.support}
Resistance levels: ${stockData.resistance}

Provide a concise analysis (2-3 sentences) with a recommendation (Buy/Hold/Sell).`;

      const result = await this.query(HF_CONFIG.models.textGeneration, {
        inputs: prompt,
        parameters: {
          max_new_tokens: 150,
          temperature: 0.7,
          top_p: 0.95,
        },
      });

      return result[0]?.generated_text || "Analysis unavailable";
    } catch (error) {
      console.error("Stock analysis error:", error);
      return "Unable to generate analysis at this time.";
    }
  }

  async predictStockMovement(historicalData) {
    try {
      // Calculate basic trend indicators
      const prices = historicalData.slice(-44); //For the Last 44 days
      const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
      const currentPrice = prices[prices.length - 1];
      const trend = currentPrice > avgPrice ? "upward" : "downward";

      const prompt = `Based on 44-day historical data with ${trend} trend, 
average price: $${avgPrice.toFixed(2)}, current price: $${currentPrice.toFixed(
        2
      )}.
Predict if the stock will: Rise, Fall, or Stay Neutral. Provide confidence %.`;

      const result = await this.query(HF_CONFIG.models.zeroShot, {
        inputs: prompt,
        parameters: {
          candidate_labels: ["Rise", "Fall", "Neutral"],
        },
      });

      return {
        prediction: result.labels[0],
        confidence: (result.scores[0] * 100).toFixed(1) + "%",
        trend: trend,
      };
    } catch (error) {
      console.error("Prediction error:", error);
      return { prediction: "Neutral", confidence: "50%", trend: "neutral" };
    }
  }
}

export default new AIService();
