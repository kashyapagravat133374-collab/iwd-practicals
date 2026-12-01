// Central API client (Practical 6). The base URL comes from an environment
// variable, so the same code works in development and after deployment:
//   development: VITE_API_URL=http://127.0.0.1:5000/api  (.env.development)
//   production:  VITE_API_URL=/api                       (same origin as Flask)
export const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/**
 * Call the Flask API and return { data, status, ms }.
 * Throws ApiError with a friendly message for HTTP errors, timeouts and
 * network failures (the user never sees a stack trace).
 */
export async function request(path, { method = "GET", json, formData, timeout = 30000, signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort("timeout"), timeout);
  if (signal) signal.addEventListener("abort", () => controller.abort("cancelled"));
  const started = performance.now();
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: json !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: json !== undefined ? JSON.stringify(json) : formData,
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(timer);
    if (controller.signal.reason === "cancelled") throw new ApiError("cancelled", -1);
    if (controller.signal.reason === "timeout") throw new ApiError("The server took too long to answer. Please try again.");
    throw new ApiError("Cannot reach the backend. Is the Flask server running?");
  }
  clearTimeout(timer);
  const ms = Math.round(performance.now() - started);
  let data = null;
  try { data = await response.json(); } catch { data = null; }
  if (!response.ok) {
    throw new ApiError(data?.error || `Request failed (${response.status})`, response.status, data);
  }
  return { data, status: response.status, ms };
}

export const api = {
  health: () => request("/health", { timeout: 8000 }),
  sentiment: (text, { source = "text", save = true, signal } = {}) =>
    request("/sentiment", { method: "POST", json: { text, source, save }, signal }),
  predictions: (params = "") => request(`/predictions${params}`),
  deletePrediction: (id) => request(`/predictions/${id}`, { method: "DELETE" }),
  classify: (file, { topK = 5, save = true } = {}) => {
    const form = new FormData();
    form.append("image", file);              // field name expected by Flask
    form.append("top_k", String(topK));
    form.append("save", String(save));
    return request("/classify", { method: "POST", formData: form, timeout: 60000 });
  },
  stats: () => request("/stats"),
  metrics: () => request("/metrics"),
  metric: (id) => request(`/metrics/${encodeURIComponent(id)}`),
};
