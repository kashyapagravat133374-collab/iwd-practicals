/*
 * Practical 2 - Live Profile Card
 * Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)
 *
 * Vanilla JavaScript (ES6+), no libraries:
 *  - captures input from form elements with the "input" event,
 *  - updates a heading, a paragraph and a label in the DOM instantly,
 *  - validates every field and shows inline feedback while the user types,
 *  - announces changes to screen readers through aria-live regions.
 */
"use strict";

/* ---------- 1. Select the DOM elements once ---------- */
const $ = (selector) => document.querySelector(selector);

const form = $("#profile-form");
const statusBox = $("#form-status");
const liveRegion = $("#live-region");
const card = $("#profile-card");

const preview = {
  name: $("#preview-name"),
  role: $("#preview-role"),
  message: $("#preview-message"),
  initials: $("#preview-initials"),
  badge: $("#preview-badge"),
  updated: $("#preview-updated"),
};

const stats = {
  chars: $("#stat-chars"),
  words: $("#stat-words"),
  valid: $("#stat-valid"),
};

const logList = $("#log-list");

/* ---------- 2. Validation rules for each field ---------- */
const NAME_PATTERN = /^[\p{L}][\p{L} .'-]*$/u;
const ROLE_PATTERN = /^[\p{L}\p{N} .,&/()+#-]*$/u;
const BLOCKED_IN_MESSAGE = /[<>{}]/;

const fields = {
  name: {
    input: $("#name-input"),
    max: 40,
    required: true,
    placeholder: "Your name",
    validate(value) {
      if (value.length === 0) return "Please enter your name.";
      if (value.length < 2) return "Name must be at least 2 characters.";
      if (value.length > this.max) return `Name is too long: ${value.length} of ${this.max} characters.`;
      if (!NAME_PATTERN.test(value)) return "Use letters, spaces, dot, apostrophe or hyphen only (no digits or symbols).";
      return "";
    },
  },
  role: {
    input: $("#role-input"),
    max: 50,
    required: false,
    placeholder: "Your role",
    validate(value) {
      if (value.length > this.max) return `Role is too long: ${value.length} of ${this.max} characters.`;
      if (!ROLE_PATTERN.test(value)) return "Role contains a character that is not allowed.";
      return "";
    },
  },
  message: {
    input: $("#message-input"),
    max: 160,
    required: true,
    placeholder: "Your message will appear here as you type.",
    validate(value) {
      if (value.length === 0) return "Please write a short message.";
      if (BLOCKED_IN_MESSAGE.test(value)) return "Remove the characters < > { } from the message.";
      if (value.length > this.max) return `Message is too long: ${value.length} of ${this.max} characters.`;
      return "";
    },
  },
};

// A field shows its error only after the user has typed in it (or pressed Save).
const touched = new Set();
let savedOnce = false;

/* ---------- 3. Small helpers ---------- */
const clean = (value) => value.replace(/\s+/g, " ").trim();

const getInitials = (name) => {
  const parts = clean(name).split(" ").filter((part) => /\p{L}/u.test(part));
  if (parts.length === 0) return "?";
  const first = parts[0].match(/\p{L}/u)[0];
  const last = parts.length > 1 ? parts[parts.length - 1].match(/\p{L}/u)[0] : "";
  return (first + last).toUpperCase();
};

const countWords = (text) => (clean(text) ? clean(text).split(" ").length : 0);

const timeNow = () =>
  new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

const logEvent = (type, detail, target = "") => {
  // Consecutive keystrokes in the same field update one log line instead of adding many.
  const top = logList.firstElementChild;
  if (target && top && top.dataset.key === `${type}:${target}`) {
    top.querySelector("time").textContent = timeNow();
    top.querySelector("span").textContent = detail;
    return;
  }
  const item = document.createElement("li");
  const time = document.createElement("time");
  const name = document.createElement("b");
  const text = document.createElement("span");
  item.dataset.key = `${type}:${target}`;
  time.textContent = timeNow();
  name.textContent = type;
  text.textContent = detail;
  item.append(time, name, text);
  logList.querySelector(".log-empty")?.remove();
  logList.prepend(item);
  while (logList.children.length > 8) logList.lastElementChild.remove();
};

const setText = (element, value, fallback) => {
  // textContent (not innerHTML) so typed text can never inject HTML.
  element.textContent = value || fallback;
  element.classList.toggle("is-empty", !value);
};

/* ---------- 4. Validation + inline feedback for one field ---------- */
const checkField = (key, { show = touched.has(key) } = {}) => {
  const field = fields[key];
  const raw = field.input.value;
  const value = key === "message" ? raw.trim() : clean(raw);
  const message = field.validate(value);
  const wrapper = field.input.closest(".field");
  const errorBox = document.getElementById(`${key}-error`);
  const counter = document.getElementById(`${key}-count`);

  // Character counter: warn at 85 %, red when over the limit.
  const length = value.length;
  counter.textContent = `${length} / ${field.max}`;
  counter.classList.toggle("is-near", length >= field.max * 0.85 && length <= field.max);
  counter.classList.toggle("is-over", length > field.max);

  if (key === "message") {
    const meter = $("#message-meter");
    meter.style.width = `${Math.min(100, (length / field.max) * 100)}%`;
    meter.classList.toggle("is-over", length > field.max);
  }

  const isValid = message === "";
  const showError = show && !isValid;
  errorBox.hidden = !showError;
  errorBox.textContent = showError ? message : "";
  field.input.setAttribute("aria-invalid", String(showError));
  wrapper.classList.toggle("is-invalid", showError);
  wrapper.classList.toggle("is-valid", isValid && length > 0);
  return { value, isValid, message };
};

/* ---------- 5. Update the preview card from the current input ---------- */
let announceTimer;

const render = () => {
  const name = checkField("name");
  const role = checkField("role");
  const message = checkField("message");

  setText(preview.name, name.value, fields.name.placeholder);
  setText(preview.role, role.value, fields.role.placeholder);
  setText(preview.message, message.value, fields.message.placeholder);
  preview.initials.textContent = getInitials(name.value);
  document.title = name.value ? `${name.value} | Live Profile Card` : "Live Profile Card | Practical 2 | Kashyap Agravat";

  const totalChars = name.value.length + role.value.length + message.value.length;
  const validCount = [name, role, message].filter((result, i) =>
    result.isValid && (i === 1 || result.value.length > 0)).length;
  stats.chars.textContent = totalChars;
  stats.words.textContent = countWords(`${name.value} ${role.value} ${message.value}`);
  stats.valid.textContent = `${validCount} / 3`;

  // Any edit after a save turns the card back into a draft; invalid fields are flagged.
  const hasShownErrors = [...touched].some((key) => !checkField(key).isValid);
  preview.badge.textContent = hasShownErrors ? "Check fields" : "Draft";
  preview.badge.classList.remove("is-saved");
  preview.badge.classList.toggle("is-warn", hasShownErrors);
  if (savedOnce) preview.updated.textContent = "Unsaved changes";

  // Polite, debounced announcement for screen-reader users.
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    liveRegion.textContent = `Preview updated. ${validCount} of 3 fields valid.`;
  }, 400);
};

/* ---------- 6. Event handling ---------- */
Object.keys(fields).forEach((key) => {
  const { input } = fields[key];

  // "input" fires on every keystroke, paste or cut: real-time update.
  input.addEventListener("input", () => {
    touched.add(key);
    render();
    logEvent("input", `#${input.id} = "${input.value.slice(0, 40)}"`, input.id);
  });

  // "blur" shows the required-field message if the user skips a field.
  input.addEventListener("blur", () => {
    if (fields[key].required) touched.add(key);
    checkField(key);
  });
});

form.addEventListener("change", (event) => {
  if (event.target.name === "accent") {
    card.dataset.accent = event.target.value;
    logEvent("change", `accent = ${event.target.value}`);
    statusBox.className = "form-status";
    statusBox.textContent = `Card accent changed to ${event.target.value}.`;
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stay on the page, no reload
  Object.keys(fields).forEach((key) => touched.add(key));
  render();

  const invalid = Object.keys(fields).filter((key) => !checkField(key, { show: true }).isValid);
  if (invalid.length > 0) {
    statusBox.className = "form-status is-error";
    statusBox.textContent = `Please fix ${invalid.length} field${invalid.length > 1 ? "s" : ""} before saving.`;
    fields[invalid[0]].input.focus();
    logEvent("submit", `blocked: ${invalid.join(", ")} invalid`);
    return;
  }

  const stamp = timeNow();
  savedOnce = true;
  preview.badge.textContent = "Saved";
  preview.badge.classList.add("is-saved");
  preview.updated.textContent = `Saved at ${stamp}`;
  card.classList.remove("flash");
  void card.offsetWidth; // restart the CSS animation
  card.classList.add("flash");
  statusBox.className = "form-status is-ok";
  statusBox.textContent = `Card saved for ${clean(fields.name.input.value)} at ${stamp}.`;
  logEvent("submit", "card saved");
});

form.addEventListener("reset", () => {
  // The browser clears the inputs after this event, so re-render on the next tick.
  setTimeout(() => {
    touched.clear();
    savedOnce = false;
    card.dataset.accent = "cyan";
    preview.updated.textContent = "Not saved yet";
    render();
    statusBox.className = "form-status";
    statusBox.textContent = "Form cleared. The preview is back to its placeholder text.";
    logEvent("reset", "all fields cleared");
    fields.name.input.focus();
  }, 0);
});

$("#sample-btn").addEventListener("click", () => {
  fields.name.input.value = "Kashyap Agravat";
  fields.role.input.value = "AI/ML Engineer & Research Student";
  fields.message.input.value =
    "Building intelligent, accessible web interfaces for the Intelligent Web Designing lab at Marwadi University.";
  Object.keys(fields).forEach((key) => touched.add(key));
  render();
  statusBox.className = "form-status";
  statusBox.textContent = "Sample details filled in. Edit any field to see the card change.";
  logEvent("click", "#sample-btn filled sample text");
});

/* ---------- 7. Dark / light theme (shared with the other practicals) ---------- */
const themeToggle = $("#theme-toggle");
const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem("portfolio-theme", theme); } catch (error) { /* private mode */ }
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} mode`);
};
themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(next);
  logEvent("click", `theme = ${next}`);
});
applyTheme(document.documentElement.getAttribute("data-theme") || "dark");

/* ---------- 8. First paint ---------- */
const empty = document.createElement("li");
empty.className = "log-empty";
empty.textContent = "Start typing to see input events here.";
logList.append(empty);
render();
liveRegion.textContent = "";
