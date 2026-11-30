/*
 * Practical 3 - Interactive Line and Bar chart dashboard with Chart.js
 * Intelligent Web Designing (01AL0501), Kashyap Agravat (92400193036)
 *
 * Dataset: faculty sample dataset for Experiment 3 (Jan-Jun sales and orders).
 * Chart.js is loaded from the jsDelivr CDN; if that fails (offline), the
 * identical local copy in vendor/chart.umd.min.js is loaded instead.
 */
"use strict";

/* ---------- 1. Sample dataset (faculty Experiment 3) ---------- */
const dataset = {
  labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  sales: [120, 150, 180, 170, 210, 240],
  orders: [50, 60, 75, 68, 85, 95],
};

/* Sample AI model metrics from the faculty Chart.js notes (not a trained model). */
const modelMetrics = {
  labels: ["Accuracy", "Precision", "Recall", "F1-Score"],
  values: [95, 92, 90, 91],
};

/* ---------- 2. Statistics computed from the data ---------- */
const sum = (values) => values.reduce((total, value) => total + value, 0);
const average = (values) => sum(values) / values.length;
const growth = (values) => ((values[values.length - 1] - values[0]) / values[0]) * 100;
const maxIndex = (values) => values.indexOf(Math.max(...values));

const fmt = (value, digits = 0) =>
  value.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const signed = (value, digits = 1) => `${value >= 0 ? "+" : ""}${fmt(value, digits)}%`;

const summary = {};
["sales", "orders"].forEach((key) => {
  const values = dataset[key];
  const peak = maxIndex(values);
  summary[key] = {
    total: sum(values),
    avg: average(values),
    peakMonth: dataset.labels[peak],
    peakValue: values[peak],
    growth: growth(values),
    first: values[0],
    last: values[values.length - 1],
  };
});

/* ---------- 3. DOM references ---------- */
const $ = (selector) => document.querySelector(selector);
const toggleButtons = [...document.querySelectorAll("#dataset-toggle [role='radio']")];
const viewStatus = $("#view-status");
const table = $("#data-table");

let currentView = "both";
let lineChart;
let barChart;
let modelChart;

/* ---------- 4. Theme-aware colours ---------- */
const palette = () => {
  const light = document.documentElement.getAttribute("data-theme") === "light";
  return light
    ? {
        sales: "#0e7490", salesFill: "rgba(14, 116, 144, 0.12)",
        orders: "#6d28d9", ordersFill: "rgba(109, 40, 217, 0.10)",
        text: "#3e4c63", grid: "rgba(14, 22, 38, 0.08)", title: "#0e1626",
        tooltipBg: "#ffffff", tooltipText: "#0e1626", tooltipBorder: "rgba(14, 22, 38, 0.15)",
        metrics: ["#0e7490", "#2563eb", "#6d28d9", "#047857"],
      }
    : {
        sales: "#22d3ee", salesFill: "rgba(34, 211, 238, 0.14)",
        orders: "#a78bfa", ordersFill: "rgba(167, 139, 250, 0.12)",
        text: "#9aa8bd", grid: "rgba(232, 238, 248, 0.07)", title: "#e8eef8",
        tooltipBg: "#0d1422", tooltipText: "#e8eef8", tooltipBorder: "rgba(232, 238, 248, 0.18)",
        metrics: ["#22d3ee", "#60a5fa", "#a78bfa", "#34d399"],
      };
};

const sharedOptions = (colors, title) => ({
  responsive: true,               // resize with the container
  maintainAspectRatio: false,     // fill the fixed-height .chart-box
  interaction: { mode: "index", intersect: false },
  plugins: {
    title: {
      display: true, text: title, color: colors.title, padding: { bottom: 6 },
      font: (context) => ({ size: context.chart.width < 420 ? 12 : 14, weight: "600" }),
    },
    legend: {
      position: "bottom",
      labels: { color: colors.text, usePointStyle: true, pointStyle: "circle", boxWidth: 8, boxHeight: 8, padding: 16 },
    },
    tooltip: {
      backgroundColor: colors.tooltipBg, titleColor: colors.tooltipText, bodyColor: colors.tooltipText,
      borderColor: colors.tooltipBorder, borderWidth: 1, padding: 10, boxPadding: 4, usePointStyle: true,
    },
  },
});

const axis = (colors, title, position = "left", drawGrid = true) => ({
  type: "linear",
  position,
  beginAtZero: true,
  title: { display: true, text: title, color: colors.text },
  ticks: { color: colors.text },
  grid: { color: colors.grid, drawOnChartArea: drawGrid },
  border: { display: false },
});

/* ---------- 5. Build the charts ---------- */
const buildLineChart = (colors) =>
  new Chart($("#lineChart"), {
    type: "line",
    data: {
      labels: dataset.labels,
      datasets: [
        {
          label: "Sales", data: dataset.sales, yAxisID: "ySales",
          borderColor: colors.sales, backgroundColor: colors.salesFill, fill: true,
          tension: 0.35, borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 7,
          pointBackgroundColor: colors.sales,
        },
        {
          label: "Orders", data: dataset.orders, yAxisID: "yOrders",
          borderColor: colors.orders, backgroundColor: colors.ordersFill, fill: false,
          borderDash: [6, 4], tension: 0.35, borderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
          pointBackgroundColor: colors.orders,
        },
      ],
    },
    options: {
      ...sharedOptions(colors, "Monthly Sales and Orders Trend (sample dataset)"),
      scales: {
        x: { ticks: { color: colors.text }, grid: { display: false }, border: { color: colors.grid } },
        ySales: axis(colors, "Sales", "left"),
        yOrders: axis(colors, "Orders", "right", false),
      },
    },
  });

const buildBarChart = (colors) =>
  new Chart($("#barChart"), {
    type: "bar",
    data: {
      labels: dataset.labels,
      datasets: [
        {
          label: "Sales", data: dataset.sales, yAxisID: "ySales",
          backgroundColor: colors.sales, borderRadius: 6, maxBarThickness: 28,
        },
        {
          label: "Orders", data: dataset.orders, yAxisID: "yOrders",
          backgroundColor: colors.orders, borderRadius: 6, maxBarThickness: 28,
        },
      ],
    },
    options: {
      ...sharedOptions(colors, "Sales vs Orders by Month (sample dataset)"),
      scales: {
        x: { ticks: { color: colors.text }, grid: { display: false }, border: { color: colors.grid } },
        ySales: axis(colors, "Sales", "left"),
        yOrders: axis(colors, "Orders", "right", false),
      },
    },
  });

const buildModelChart = (colors) =>
  new Chart($("#modelChart"), {
    type: "bar",
    data: {
      labels: modelMetrics.labels,
      datasets: [{
        label: "Performance (%)", data: modelMetrics.values,
        backgroundColor: colors.metrics, borderRadius: 6, maxBarThickness: 22,
      }],
    },
    options: {
      ...sharedOptions(colors, "Sample model metrics (%)"),
      indexAxis: "y",
      interaction: { mode: "nearest", intersect: true },
      plugins: {
        ...sharedOptions(colors, "Sample model metrics (%)").plugins,
        legend: { display: false },
        tooltip: {
          ...sharedOptions(colors, "").plugins.tooltip,
          callbacks: { label: (context) => ` ${context.parsed.x}%` },
        },
      },
      scales: {
        x: { min: 0, max: 100, ticks: { color: colors.text, callback: (v) => `${v}%` }, grid: { color: colors.grid }, border: { display: false } },
        y: { ticks: { color: colors.text }, grid: { display: false }, border: { display: false } },
      },
    },
  });

/* ---------- 6. Dataset toggle: Sales / Orders / Both ---------- */
const VIEW_TEXT = {
  sales: "Showing sales only.",
  orders: "Showing orders only.",
  both: "Showing sales and orders.",
};

const applyView = (view) => {
  currentView = view;
  toggleButtons.forEach((button) => {
    const active = button.dataset.view === view;
    button.setAttribute("aria-checked", String(active));
    button.tabIndex = active ? 0 : -1;
  });

  [lineChart, barChart].forEach((chart) => {
    // setDatasetVisibility is the same switch a legend click uses.
    chart.setDatasetVisibility(0, view !== "orders");
    chart.setDatasetVisibility(1, view !== "sales");
    chart.options.scales.ySales.display = view !== "orders";
    chart.options.scales.yOrders.display = view !== "sales";
    chart.options.scales.yOrders.grid.drawOnChartArea = view === "orders";
    chart.update();
  });

  table.classList.toggle("dim-sales", view === "orders");
  table.classList.toggle("dim-orders", view === "sales");
  renderStats(view);
  viewStatus.textContent = VIEW_TEXT[view];
};

toggleButtons.forEach((button, index) => {
  button.addEventListener("click", () => applyView(button.dataset.view));
  // Arrow keys move between options, as in a native radio group.
  button.addEventListener("keydown", (event) => {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = toggleButtons[(index + step + toggleButtons.length) % toggleButtons.length];
    next.focus();
    applyView(next.dataset.view);
  });
});

/* Keep the Sales/Orders/Both toggle in sync when a legend item is clicked. */
const legendClick = (event, legendItem, legend) => {
  const chart = legend.chart;
  const index = legendItem.datasetIndex;
  chart.setDatasetVisibility(index, !chart.isDatasetVisible(index));
  const salesOn = chart.isDatasetVisible(0);
  const ordersOn = chart.isDatasetVisible(1);
  chart.options.scales.ySales.display = salesOn;
  chart.options.scales.yOrders.display = ordersOn;
  chart.options.scales.yOrders.grid.drawOnChartArea = ordersOn && !salesOn;
  chart.update();
  const hidden = !chart.isDatasetVisible(index) ? "hidden" : "shown";
  viewStatus.textContent = `${legendItem.text} ${hidden} in the ${chart.config.type} chart (legend click).`;
};

/* ---------- 7. Summary cards and data table ---------- */
function renderStats(view) {
  const main = view === "orders" ? "orders" : "sales";
  const other = main === "sales" ? "orders" : "sales";
  const m = summary[main];
  const o = summary[other];
  const name = main === "sales" ? "Sales" : "Orders";
  const otherName = other === "sales" ? "Sales" : "Orders";
  const showOther = view === "both";

  $("#stat-total").textContent = fmt(m.total);
  $("#stat-total-sub").textContent = `${name}, Jan–Jun${showOther ? ` · ${otherName} ${fmt(o.total)}` : ""}`;
  $("#stat-avg").textContent = fmt(m.avg, 1);
  $("#stat-avg-sub").textContent = `${name} per month${showOther ? ` · ${otherName} ${fmt(o.avg, 1)}` : ""}`;
  $("#stat-max").textContent = `${m.peakMonth} · ${fmt(m.peakValue)}`;
  $("#stat-max-sub").textContent = `Highest ${name.toLowerCase()}${showOther ? ` · ${otherName} peak ${o.peakMonth} (${fmt(o.peakValue)})` : ""}`;
  $("#stat-growth").textContent = signed(m.growth);
  $("#stat-growth-sub").textContent = `${name} ${m.first} → ${m.last}${showOther ? ` · ${otherName} ${signed(o.growth)}` : ""}`;
}

const renderTable = () => {
  const body = table.querySelector("tbody");
  const salesPeak = maxIndex(dataset.sales);
  const ordersPeak = maxIndex(dataset.orders);
  body.replaceChildren();
  dataset.labels.forEach((month, i) => {
    const row = document.createElement("tr");
    const sales = dataset.sales[i];
    const orders = dataset.orders[i];
    const change = i === 0 ? null : ((sales - dataset.sales[i - 1]) / dataset.sales[i - 1]) * 100;
    const cells = [
      { text: month, scope: true },
      { text: fmt(sales), cls: `col-sales${i === salesPeak ? " is-max" : ""}` },
      { text: fmt(orders), cls: `col-orders${i === ordersPeak ? " is-max" : ""}` },
      { text: fmt(sales / orders, 2) },
      { text: change === null ? "–" : signed(change), cls: change === null ? "" : change >= 0 ? "delta-up" : "delta-down" },
    ];
    cells.forEach((cell) => {
      const el = document.createElement(cell.scope ? "th" : "td");
      if (cell.scope) el.scope = "row";
      el.textContent = cell.text;
      if (cell.cls) el.className = cell.cls;
      row.append(el);
    });
    body.append(row);
  });

  const foot = document.createElement("tfoot");
  const total = document.createElement("tr");
  [["Total", "th"], [fmt(summary.sales.total), "td", "col-sales"], [fmt(summary.orders.total), "td", "col-orders"],
   [fmt(summary.sales.total / summary.orders.total, 2), "td"], ["", "td"]].forEach(([text, tag, cls]) => {
    const el = document.createElement(tag);
    if (tag === "th") el.scope = "row";
    if (cls) el.className = cls;
    el.textContent = text;
    total.append(el);
  });
  foot.append(total);
  table.querySelector("tfoot")?.remove();
  table.append(foot);
};

/* ---------- 8. Theme toggle (re-colours the charts) ---------- */
const themeToggle = $("#theme-toggle");

const buildCharts = () => {
  [lineChart, barChart, modelChart].forEach((chart) => chart?.destroy());
  const colors = palette();
  Chart.defaults.font.family = '"Inter", system-ui, sans-serif';
  Chart.defaults.color = colors.text;
  lineChart = buildLineChart(colors);
  barChart = buildBarChart(colors);
  modelChart = buildModelChart(colors);
  [lineChart, barChart].forEach((chart) => { chart.options.plugins.legend.onClick = legendClick; });
  applyView(currentView);
};

const applyTheme = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
  try { localStorage.setItem("portfolio-theme", theme); } catch (error) { /* private mode */ }
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} mode`);
};

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  applyTheme(next);
  if (window.Chart) buildCharts();
});

/* ---------- 9. Start: use the CDN copy, or fall back to the local copy ---------- */
const start = () => {
  applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
  renderTable();
  buildCharts();
};

if (window.Chart) {
  start();
} else {
  const local = document.createElement("script");
  local.src = "vendor/chart.umd.min.js";
  local.onload = start;
  local.onerror = () => { viewStatus.textContent = "Chart.js could not be loaded."; };
  document.head.append(local);
}
