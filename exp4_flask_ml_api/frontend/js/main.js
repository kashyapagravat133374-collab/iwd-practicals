/*
 * Practical 4 - frontend for the Flask Iris API (faculty guide Step 32)
 * Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)
 *
 * Reads four measurements, validates them, sends
 *   POST /predict  {"features": [sl, sw, pl, pw]}
 * with fetch(), and shows the JSON response.
 */
"use strict";

/* Same origin when served by Flask at /app/; local API when opened as a file. */
const API_BASE = location.protocol.startsWith("http") ? "" : "http://127.0.0.1:5000";

const $ = (selector) => document.querySelector(selector);
const form = $("#predict-form");
const predictBtn = $("#predict-btn");
const statusBox = $("#form-status");
const skipCheck = $("#skip-client-check");
const resultCard = $("#result-card");

const inputs = [
  { el: $("#sepal-length"), label: "Sepal length" },
  { el: $("#sepal-width"), label: "Sepal width" },
  { el: $("#petal-length"), label: "Petal length" },
  { el: $("#petal-width"), label: "Petal width" },
];

/* ---------- Client-side validation ---------- */
const validate = ({ el, label }) => {
  const raw = el.value.trim();
  if (raw === "" && el.validity.badInput) return `${label} must be a number.`;
  if (raw === "") return `${label} is required.`;
  const value = Number(raw);
  if (!Number.isFinite(value)) return `${label} must be a number.`;
  if (value <= 0) return `${label} must be greater than 0.`;
  if (value > 30) return `${label} must be at most 30 cm.`;
  return "";
};

const showFieldError = (item, message) => {
  const box = document.getElementById(`${item.el.id}-error`);
  box.textContent = message;
  box.hidden = !message;
  item.el.setAttribute("aria-invalid", String(Boolean(message)));
};

// Errors appear on Predict; after that, each field re-checks itself while typing.
// (No validation on blur: a message appearing on blur would shift the layout
// under the pointer and could swallow the click on Predict.)
inputs.forEach((item) => {
  item.el.addEventListener("input", () => {
    if (item.el.getAttribute("aria-invalid") === "true") showFieldError(item, validate(item));
  });
});

/* ---------- Rendering ---------- */
const pretty = (value) => JSON.stringify(value, null, 2);

const renderSuccess = (data, ms) => {
  resultCard.dataset.state = "success";
  $("#result-species").textContent = data.prediction;
  $("#result-confidence").textContent = `Confidence ${(data.confidence * 100).toFixed(1)} % (highest class probability)`;
  const list = $("#prob-list");
  list.replaceChildren();
  Object.entries(data.probabilities || {}).forEach(([name, p]) => {
    const li = document.createElement("li");
    if (name === data.prediction) li.className = "is-top";
    const label = document.createElement("span");
    label.className = "prob-name";
    label.textContent = name;
    const bar = document.createElement("span");
    bar.className = "prob-bar";
    const fill = document.createElement("span");
    fill.style.width = `${(p * 100).toFixed(1)}%`;
    bar.append(fill);
    const val = document.createElement("span");
    val.className = "prob-val";
    val.textContent = `${(p * 100).toFixed(1)}%`;
    li.append(label, bar, val);
    list.append(li);
  });
  $("#result-meta").textContent = `200 OK · ${ms} ms`;
};

const renderError = (message, statusText) => {
  resultCard.dataset.state = "error";
  $("#result-species").textContent = "Request rejected";
  $("#result-confidence").textContent = message;
  $("#prob-list").replaceChildren();
  $("#result-meta").textContent = statusText;
};

const setExchange = (requestBody, responseBody, statusText, ok) => {
  $("#request-json").textContent = pretty(requestBody);
  $("#response-json").textContent = typeof responseBody === "string" ? responseBody : pretty(responseBody);
  const status = $("#json-status");
  status.textContent = statusText;
  status.className = `card-note ${ok ? "is-ok" : "is-error"}`;
};

/* ---------- Submit: POST /predict ---------- */
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusBox.className = "form-status";

  let features;
  if (skipCheck.checked) {
    // Send what was typed (numbers where possible, empty fields left out)
    // so the API's own validation can be seen.
    features = inputs
      .map(({ el }) => el.value.trim())
      .filter((raw) => raw !== "")
      .map((raw) => (Number.isFinite(Number(raw)) ? Number(raw) : raw));
    inputs.forEach((item) => showFieldError(item, ""));
  } else {
    const errors = inputs.map((item) => {
      const message = validate(item);
      showFieldError(item, message);
      return message;
    });
    const firstBad = errors.findIndex(Boolean);
    if (firstBad !== -1) {
      statusBox.className = "form-status is-error";
      statusBox.textContent = `Please fix ${errors.filter(Boolean).length} field(s) before predicting.`;
      inputs[firstBad].el.focus();
      return;
    }
    features = inputs.map(({ el }) => Number(el.value));
  }

  const body = { features };
  predictBtn.disabled = true;
  predictBtn.textContent = "Predicting…";
  const started = performance.now();
  try {
    const response = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const ms = Math.round(performance.now() - started);
    const data = await response.json();
    const statusText = `${response.status} ${response.statusText || (response.ok ? "OK" : "Error")} · ${ms} ms`;
    setExchange(body, data, statusText, response.ok);
    if (response.ok) {
      renderSuccess(data, ms);
      statusBox.className = "form-status is-ok";
      statusBox.textContent = `Predicted ${data.prediction}.`;
    } else {
      renderError(data.error || "The API returned an error.", `${response.status} · ${ms} ms`);
      statusBox.className = "form-status is-error";
      statusBox.textContent = `API error: ${data.error}`;
    }
  } catch (error) {
    setExchange(body, `Network error: ${error.message}`, "No response", false);
    renderError("The API could not be reached. Start it with: python app.py", "No response");
    statusBox.className = "form-status is-error";
    statusBox.textContent = "The API could not be reached.";
  } finally {
    predictBtn.disabled = false;
    predictBtn.textContent = "Predict";
  }
});

form.addEventListener("reset", () => {
  setTimeout(() => {
    inputs.forEach((item) => showFieldError(item, ""));
    resultCard.dataset.state = "idle";
    $("#result-species").textContent = "—";
    $("#result-confidence").textContent = "Fill in the measurements and press Predict.";
    $("#prob-list").replaceChildren();
    $("#result-meta").textContent = "No request yet";
    $("#request-json").textContent = "{}";
    $("#response-json").textContent = "{}";
    $("#json-status").textContent = "—";
    $("#json-status").className = "card-note";
    statusBox.className = "form-status";
    statusBox.textContent = "Form cleared.";
    inputs[0].el.focus();
  }, 0);
});

document.querySelectorAll(".sample-btn").forEach((button) => {
  button.addEventListener("click", () => {
    button.dataset.sample.split(",").forEach((value, i) => {
      inputs[i].el.value = value;
      showFieldError(inputs[i], "");
    });
    statusBox.className = "form-status";
    statusBox.textContent = `Sample ${button.dataset.sample.replaceAll(",", ", ")} filled in. Press Predict.`;
  });
});

/* ---------- API status and model info (GET /health, GET /model-info) ---------- */
const pill = $("#api-pill");
const checkHealth = async () => {
  try {
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    const online = response.ok && data.status === "healthy";
    pill.dataset.state = online ? "online" : "offline";
    $("#api-pill-text").textContent = online ? "API online" : "API unhealthy";
  } catch (error) {
    pill.dataset.state = "offline";
    $("#api-pill-text").textContent = "API offline";
  }
};

const loadModelInfo = async () => {
  try {
    const data = await (await fetch(`${API_BASE}/model-info`)).json();
    $("#mi-algo").textContent = "Random Forest (100 trees)";
    $("#mi-acc").textContent = `${(data.test_accuracy * 100).toFixed(1)} %`;
    $("#mi-rows").textContent = `${data.train_rows} / ${data.test_rows}`;
    $("#mi-f1").textContent = data.macro_f1.toFixed(3);
  } catch (error) {
    $("#mi-algo").textContent = "Unavailable";
  }
};

/* ---------- Theme ---------- */
const themeToggle = $("#theme-toggle");
const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem("portfolio-theme", theme); } catch (error) { /* ignore */ }
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} mode`);
};
themeToggle.addEventListener("click", () =>
  applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light"));
applyTheme(document.documentElement.getAttribute("data-theme") || "dark");

checkHealth();
loadModelInfo();
