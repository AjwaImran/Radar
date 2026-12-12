const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const BACKEND_HINT = "Start it with: cd backend, then uvicorn main:app --port 8000";

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, options);
  } catch {
    throw new Error(`The backend is not reachable. ${BACKEND_HINT}`);
  }
  if (!res.ok) {
    let detail;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      detail = res.statusText;
    }
    throw new Error(detail || `Request failed (${res.status})`);
  }
  return res.json();
}

const post = (path, body) =>
  request(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const api = {
  health: () => request("/health"),
  getModels: () => request("/models"),
  preprocess: (features) => post("/preprocess", { features }),
  predict: (model, features) => post(`/predict/${model}`, { features }),
  sendEvent: (model, features, label) => post("/event", { model, features, label }),
  driftStatus: (model) => request(`/drift/status?model=${model}`),
  resetDrift: (model) => post(`/drift/reset?model=${model}`, {}),
};
