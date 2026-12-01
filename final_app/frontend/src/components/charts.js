// Chart.js setup shared by the dashboard pages (Practicals 7 and 12).
import {
  BarElement, CategoryScale, Chart as ChartJS, Filler, Legend, LinearScale,
  LineElement, PointElement, Title, Tooltip, ArcElement,
} from "chart.js";
import { MatrixController, MatrixElement } from "chartjs-chart-matrix";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement,
  Filler, Tooltip, Legend, Title, MatrixController, MatrixElement);

export const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Colours for the current theme (call again after the theme changes). */
export function chartColors() {
  return {
    ink: cssVar("--ink"), muted: cssVar("--muted"), line: cssVar("--line"),
    accent: cssVar("--accent"), accent2: cssVar("--accent-2"),
    pos: cssVar("--pos"), neg: cssVar("--neg"), neu: cssVar("--neu"), warn: cssVar("--warn"),
    surface: cssVar("--surface-solid"),
  };
}

export function baseOptions(c, extra = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400 },
    plugins: {
      legend: { labels: { color: c.muted, usePointStyle: true, boxWidth: 8 } },
      tooltip: { backgroundColor: c.surface, titleColor: c.ink, bodyColor: c.ink, borderColor: c.line, borderWidth: 1 },
    },
    scales: {
      x: { ticks: { color: c.muted }, grid: { color: c.line } },
      y: { ticks: { color: c.muted }, grid: { color: c.line } },
    },
    ...extra,
  };
}

/** Writes the count inside each confusion-matrix cell. */
export const matrixLabels = {
  id: "matrixLabels",
  afterDatasetsDraw(chart, _args, opts) {
    const { ctx } = chart;
    const meta = chart.getDatasetMeta(0);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    meta.data.forEach((el, i) => {
      const d = chart.data.datasets[0].data[i];
      const { x, y, width, height } = el.getProps(["x", "y", "width", "height"], true);
      const size = Math.max(9, Math.min(15, Math.min(width, height) / 3.2));
      ctx.font = `600 ${size}px Inter, sans-serif`;
      ctx.fillStyle = d.share > 0.55 ? opts.onStrong : opts.color;
      ctx.fillText(opts.mode === "percent" ? `${(d.share * 100).toFixed(0)}%` : d.v, x + width / 2, y + height / 2);
    });
    ctx.restore();
  },
};
