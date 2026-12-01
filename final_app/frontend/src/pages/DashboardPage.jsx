import { useCallback, useEffect, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import { Link } from "react-router-dom";
import { baseOptions, chartColors } from "../components/charts";
import { useThemeName } from "../hooks/useTheme";
import { api } from "../services/api";

// Practical 12: home dashboard. Every number comes from GET /api/stats
// (saved predictions in MongoDB) and GET /api/metrics (evaluation files).
const FEATURES = [
  ["/sentiment", "Sentiment analysis", "Type or speak a sentence; a Transformer returns Positive, Negative or Neutral.", "Practicals 5, 6, 9"],
  ["/image", "Image classification", "Upload a photo; MobileNetV2 returns the top ImageNet classes.", "Practical 8"],
  ["/performance", "Model performance", "Accuracy, F1 and confusion matrices from real test sets.", "Practical 7"],
  ["/history", "History", "Every saved prediction, stored in MongoDB.", "Practical 12"],
];

export default function DashboardPage() {
  const theme = useThemeName();
  const [stats, setStats] = useState(null);
  const [models, setModels] = useState([]);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(null);

  const load = useCallback(async () => {
    try {
      const [s, m] = await Promise.all([api.stats(), api.metrics()]);
      setStats(s.data); setModels(m.data.models); setError(""); setUpdated(new Date());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);        // live refresh
    return () => clearInterval(timer);
  }, [load]);

  const c = chartColors();
  const sl = stats?.sentiment_labels || {};
  const days = Object.keys(stats?.per_day || {});
  const imgs = Object.entries(stats?.image_labels || {});
  const pct = (v) => (v == null ? "–" : `${(v * 100).toFixed(1)} %`);
  const main = models.find((m) => m.id === "sentiment-tweeteval");

  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Practical 12 · Final lab project</p>
        <h1 className="page-title">Intelligent Web App</h1>
        <p className="page-lead">
          React frontend, Flask API, MongoDB and three AI features in one application.
          The charts update every 10 seconds from the saved predictions.
        </p>
      </div>
      {error && <div className="alert alert-error" role="alert" style={{ marginBottom: "1rem" }}>{error}</div>}

      <div className="grid grid-4" style={{ marginBottom: "1.1rem" }}>
        <div className="card stat"><p className="k">Saved predictions</p><p className="v">{stats ? stats.total : "–"}</p><p className="s">storage: {stats?.storage ?? "–"}</p></div>
        <div className="card stat"><p className="k">Sentiment requests</p><p className="v">{stats ? stats.by_type.sentiment : "–"}</p><p className="s">{stats ? `${stats.sentiment_sources.voice ?? 0} by voice` : "\u00a0"}</p></div>
        <div className="card stat"><p className="k">Images classified</p><p className="v">{stats ? stats.by_type.image : "–"}</p><p className="s">avg confidence {pct(stats?.avg_confidence.image)}</p></div>
        <div className="card stat"><p className="k">Sentiment model accuracy</p><p className="v">{main ? pct(main.accuracy) : "–"}</p><p className="s">{main ? `TweetEval test, ${main.n_samples.toLocaleString()} tweets` : "\u00a0"}</p></div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: "1.1rem" }}>
        <section className="card">
          <div className="card-head"><h2 className="card-title">Sentiment results</h2><span className="card-note">GET /api/stats</span></div>
          <div className="chart-box">
            {stats && stats.by_type.sentiment > 0
              ? <Doughnut key={theme} data={{
                  labels: ["Positive", "Neutral", "Negative"],
                  datasets: [{ data: [sl.Positive || 0, sl.Neutral || 0, sl.Negative || 0], backgroundColor: [c.pos, c.neu, c.neg], borderColor: c.surface, borderWidth: 2 }],
                }} options={{ responsive: true, maintainAspectRatio: false, animation: false, cutout: "62%", plugins: baseOptions(c).plugins }} />
              : <p className="result-empty">No sentiment predictions saved yet.</p>}
          </div>
        </section>
        <section className="card">
          <div className="card-head"><h2 className="card-title">Predictions per day</h2><span className="card-note">last 14 days</span></div>
          <div className="chart-box">
            {days.length
              ? <Bar key={theme} data={{ labels: days.map((d) => d.slice(5)), datasets: [{ label: "Predictions", data: days.map((d) => stats.per_day[d]), backgroundColor: c.accent, borderRadius: 6 }] }}
                  options={baseOptions(c, { animation: false, plugins: { ...baseOptions(c).plugins, legend: { display: false } } })} />
              : <p className="result-empty">No data yet.</p>}
          </div>
        </section>
        <section className="card">
          <div className="card-head"><h2 className="card-title">Top image classes</h2><span className="card-note">saved uploads</span></div>
          <div className="chart-box">
            {imgs.length
              ? <Bar key={theme} data={{ labels: imgs.map(([l]) => l), datasets: [{ label: "Images", data: imgs.map(([, n]) => n), backgroundColor: c.accent2, borderRadius: 6 }] }}
                  options={baseOptions(c, { animation: false, indexAxis: "y", plugins: { ...baseOptions(c).plugins, legend: { display: false } },
                    scales: { x: { ticks: { color: c.muted, precision: 0 }, grid: { color: c.line } }, y: { ticks: { color: c.muted }, grid: { display: false } } } })} />
              : <p className="result-empty">No images classified yet.</p>}
          </div>
        </section>
      </div>

      <div className="grid grid-4">
        {FEATURES.map(([to, title, text, tag]) => (
          <Link to={to} className="card feature" key={to}>
            <span className="card-note">{tag}</span>
            <h2 className="card-title">{title}</h2>
            <p className="hint" style={{ margin: 0 }}>{text}</p>
          </Link>
        ))}
      </div>
      <p className="hint" style={{ marginTop: "1rem", textAlign: "right" }}>{updated ? `Updated ${updated.toLocaleTimeString("en-IN")}` : "Loading…"}</p>
    </>
  );
}
