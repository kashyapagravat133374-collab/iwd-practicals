import { Chart } from "react-chartjs-2";
import { chartColors, matrixLabels } from "./charts";

/** Confusion matrix as a Chart.js heatmap (chartjs-chart-matrix).
 *  Rows = actual class, columns = predicted class. Colour = share of the row. */
export default function ConfusionMatrix({ labels, matrix, mode = "count", theme }) {
  const c = chartColors();
  const n = labels.length;
  const cells = [];
  matrix.forEach((row, i) => {
    const total = row.reduce((a, b) => a + b, 0) || 1;
    row.forEach((v, j) => cells.push({ x: labels[j], y: labels[i], v, share: v / total, diag: i === j }));
  });
  const short = (l) => (l.length > 16 ? `${l.slice(0, 15)}…` : l);
  const data = {
    datasets: [{
      label: "Confusion matrix",
      data: cells,
      backgroundColor: (ctx) => {
        const d = ctx.raw;
        if (!d) return "transparent";
        const alpha = 0.08 + 0.85 * d.share;
        const base = d.diag ? c.accent : c.neg;
        return colorWithAlpha(base, d.v === 0 ? 0.04 : alpha);
      },
      borderColor: c.line,
      borderWidth: 1,
      width: ({ chart }) => ((chart.chartArea || {}).width || 0) / n - 2,
      height: ({ chart }) => ((chart.chartArea || {}).height || 0) / n - 2,
    }],
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: { display: false },
      matrixLabels: { color: c.ink, onStrong: theme === "light" ? "#ffffff" : "#070b14", mode },
      tooltip: {
        backgroundColor: c.surface, titleColor: c.ink, bodyColor: c.ink, borderColor: c.line, borderWidth: 1,
        callbacks: {
          title: () => "",
          label: (ctx) => `Actual ${ctx.raw.y} → predicted ${ctx.raw.x}: ${ctx.raw.v} (${(ctx.raw.share * 100).toFixed(1)}% of row)`,
        },
      },
    },
    scales: {
      x: { type: "category", labels, offset: true, position: "top", grid: { display: false },
        ticks: { color: c.muted, callback: (v) => short(labels[v]), maxRotation: 50, minRotation: n > 4 ? 50 : 0 },
        title: { display: true, text: "Predicted", color: c.muted } },
      y: { type: "category", labels, offset: true, reverse: false, grid: { display: false },
        ticks: { color: c.muted, callback: (v) => short(labels[v]) },
        title: { display: true, text: "Actual", color: c.muted } },
    },
  };
  return (
    <div className="matrix-box" role="img"
      aria-label={`Confusion matrix. ${labels.map((l, i) => `${l}: ${matrix[i][i]} of ${matrix[i].reduce((a, b) => a + b, 0)} correct`).join("; ")}`}>
      <Chart type="matrix" data={data} options={options} plugins={[matrixLabels]} />
    </div>
  );
}

function colorWithAlpha(color, alpha) {
  if (color.startsWith("#")) {
    const hex = color.length === 4 ? color.slice(1).split("").map((h) => h + h).join("") : color.slice(1, 7);
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return color;
}
