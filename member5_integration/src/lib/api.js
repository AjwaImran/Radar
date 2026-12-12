// src/lib/api.js
const BASE_URL = "http://localhost:8000";

export const api = {
  getModels: async () => {
    const res = await fetch(`${BASE_URL}/models`);
    return res.json();
  },
  getFeatures: async () => {
    const res = await fetch(`${BASE_URL}/features`);
    return res.json();
  },
  preprocess: async (features) => {
    const res = await fetch(`${BASE_URL}/preprocess`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ features }),
    });
    return res.json();
  },
  predict: async (modelName, features) => {
    const res = await fetch(`${BASE_URL}/predict/${modelName}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ features }),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
  sendEvent: async (model, features, label) => {
    const res = await fetch(`${BASE_URL}/event`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, features, label }),
    });
    return res.json();
  },
  getDriftStatus: async () => {
    const res = await fetch(`${BASE_URL}/drift/status`);
    return res.json();
  },
};