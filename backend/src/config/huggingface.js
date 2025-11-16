import dotenv from "dotenv";

dotenv.config();

export const HF_CONFIG = {
  apiKey: process.env.HUGGINGFACE_API_KEY,
  baseUrl: "https://api-inference.huggingface.co/models",
  models: {
    textGeneration: "mistralai/Mixtral-8x7B-Instruct-v0.1",
    sentiment: "ProsusAI/finbert",
    zeroShot: "facebook/bart-large-mnli",
  },
};
