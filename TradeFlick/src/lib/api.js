import { auth } from "./firebase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function getAuthToken() {
  const user = auth.currentUser;
  if (user) {
    return await user.getIdToken();
  }
  return null;
}

export async function apiRequest(endpoint, options = {}) {
  const token = await getAuthToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
}

export const analysisAPI = {
  getTodaysPicks: () => apiRequest("/analysis/picks"),
  getUserHistory: (limit = 10) =>
    apiRequest(`/analysis/history?limit=${limit}`),
};

export const stockAPI = {
  search: (query) =>
    apiRequest(`/stocks/search?q=${encodeURIComponent(query)}`),
  getDetails: (symbol) => apiRequest(`/stocks/${symbol}`),
  getMarketOverview: () => apiRequest("/stocks/market-overview"),
};

export const alertsAPI = {
  getAll: () => apiRequest("/alerts"),
  create: (alert) =>
    apiRequest("/alerts", {
      method: "POST",
      body: JSON.stringify(alert),
    }),
  delete: (id) => apiRequest(`/alerts/${id}`, { method: "DELETE" }),
};
