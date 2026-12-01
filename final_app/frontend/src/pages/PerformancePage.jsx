import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import ConfusionMatrix from "../components/ConfusionMatrix";
import { baseOptions, chartColors } from "../components/charts";
import { useThemeName } from "../hooks/useTheme";
import { api } from "../services/api";

const pct = (v) => (v == null ? "–" : `${(v * 100).toFixed(1)} %`);

export default function PerformancePage() {
  const theme = useThemeName();
  const [list, setList] = useState(null);
  const [selected, setSelected] = useState(null);
  const [report, setReport] = useState(null);
  const [mode, setMode] = useState("count");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.metrics()
      .then(({ data }) => {
        setList(data.models);
        if (data.models.length) setSelected(data.models[0].id);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setReport(null);
    api.metric(selected).then(({ data }) => setReport(data)).catch((e) => setError(e.message));
  }, [selected]);

  const c = chartColors();
  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Practical 7 · Model performance dashboard</p>
        <h1 className="page-title">Model Performance</h1>
        <p className="page-lead">
          Accuracy, precision, recall, F1-score and confusion matrices of the models used in this app,
          measured by running each model on a labelled test set (<span className="mono">backend/evaluation</span>).
        </p>
      </div>

      {loading && <p className="result-empty"><span className="spinner" style={{ display: "inline-block", verticalAlign: "-2px" }} /> Loading metrics…</p>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {list && list.length === 0 && <div className="alert alert-info">No evaluation results yet. Run the scripts in backend/evaluation.</div>}

      {list && list.length > 0 && (
        <>
          <section className="card" style={{ marginBottom: "1.1rem" }}>
            <div className="card-head">
              <h2 className="card-title">Models compared</h2>
              <span className="card-note">GET /api/metrics · {list.length} evaluations</span>
            </div>
            <div className="chart-box">
              <Bar key={`cmp-${theme}`} data={{
                labels: list.map((m) => m.name),
                datasets: [
                  { label: "Accuracy", data: list.map((m) => m.accuracy * 100), backgroundColor: c.accent, borderRadius: 6 },
                  { label: "Macro F1", data: list.map((m) => m.macro.f1 * 100), backgroundColor: c.accent2, borderRadius: 6 },
                ],
              }} options={baseOptions(c, {
                indexAxis: "y",
                scales: {
                  x: { min: 0, max: 100, ticks: { color: c.muted, callback: (v) => `${v}%` }, grid: { color: c.line } },
                  y: { ticks: { color: c.muted, callback(v) { const l = this.getLabelForValue(v); const max = this.chart.width < 520 ? 18 : 34; return l.length > max ? `${l.slice(0, max - 1)}…` : l; } }, grid: { display: false } },
                },
              })} />
            </div>
          </section>

          <div className="row" role="tablist" aria-label="Choose a model" style={{ marginBottom: "1rem" }}>
            {list.map((m) => (
              <button key={m.id} type="button" role="tab" aria-selected={selected === m.id}
                className={`chip ${selected === m.id ? "chip-on" : ""}`} onClick={() => setSelected(m.id)}>
                {m.name}
              </button>
            ))}
          </div>

          {!report && <p className="result-empty">Loading…</p>}
          {report && (
            <>
              <div className="grid grid-4" style={{ marginBottom: "1.1rem" }}>
                {[["Accuracy", report.accuracy, `${report.n_samples.toLocaleString()} test samples`],
                  ["Precision (macro)", report.macro.precision, "mean over classes"],
                  ["Recall (macro)", report.macro.recall, "mean over classes"],
                  ["F1-score (macro)", report.macro.f1, `weighted F1 ${pct(report.weighted.f1)}`]].map(([k, v, s]) => (
                  <div className="card stat" key={k}><p className="k">{k}</p><p className="v">{pct(v)}</p><p className="s">{s}</p></div>
                ))}
              </div>

              <div className="grid grid-2">
                <section className="card">
                  <div className="card-head">
                    <h2 className="card-title">Confusion matrix</h2>
                    <div className="row">
                      <label className="toggle"><input type="radio" name="mode" checked={mode === "count"} onChange={() => setMode("count")} /> counts</label>
                      <label className="toggle"><input type="radio" name="mode" checked={mode === "percent"} onChange={() => setMode("percent")} /> row %</label>
                    </div>
                  </div>
                  <ConfusionMatrix key={`${report.id}-${theme}-${mode}`} labels={report.labels} matrix={report.confusion_matrix} mode={mode} theme={theme} />
                  <p className="hint">Rows are the true class, columns the predicted class. The diagonal holds the correct predictions.</p>
                </section>

                <div className="stack">
                  <section className="card">
                    <div className="card-head"><h2 className="card-title">Per-class scores</h2><span className="card-note">precision · recall · F1</span></div>
                    <div className="chart-box">
                      <Bar key={`pc-${report.id}-${theme}`} data={{
                        labels: report.per_class.map((p) => p.label),
                        datasets: [
                          { label: "Precision", data: report.per_class.map((p) => p.precision * 100), backgroundColor: c.accent, borderRadius: 4 },
                          { label: "Recall", data: report.per_class.map((p) => p.recall * 100), backgroundColor: c.accent2, borderRadius: 4 },
                          { label: "F1", data: report.per_class.map((p) => p.f1 * 100), backgroundColor: c.pos, borderRadius: 4 },
                        ],
                      }} options={baseOptions(c, { scales: {
                        x: { ticks: { color: c.muted, autoSkip: false, maxRotation: 50, callback(v) { const l = this.getLabelForValue(v); return l.length > 16 ? `${l.slice(0, 15)}…` : l; } }, grid: { display: false } },
                        y: { min: 0, max: 100, ticks: { color: c.muted, callback: (v) => `${v}%` }, grid: { color: c.line } } } })} />
                    </div>
                  </section>
                  {report.confidence_bins && (
                    <section className="card">
                      <div className="card-head"><h2 className="card-title">Accuracy by confidence</h2><span className="card-note">is a confident answer a correct one?</span></div>
                      <div className="chart-box">
                        <Line key={`cb-${report.id}-${theme}`} data={{
                          labels: report.confidence_bins.map((b) => b.range),
                          datasets: [
                            { type: "line", label: "Accuracy", data: report.confidence_bins.map((b) => (b.accuracy == null ? null : b.accuracy * 100)), borderColor: c.accent, backgroundColor: c.accent, tension: 0, spanGaps: false, pointRadius: 4, yAxisID: "y" },
                            { type: "bar", label: "Predictions", data: report.confidence_bins.map((b) => b.count), backgroundColor: `${c.accent2}55`, yAxisID: "y1", borderRadius: 4 },
                          ],
                        }} options={baseOptions(c, { scales: {
                          x: { title: { display: true, text: "model confidence", color: c.muted }, ticks: { color: c.muted }, grid: { display: false } },
                          y: { min: 0, max: 100, ticks: { color: c.muted, callback: (v) => `${v}%` }, grid: { color: c.line }, title: { display: true, text: "accuracy", color: c.muted } },
                          y1: { position: "right", ticks: { color: c.muted }, grid: { display: false }, title: { display: true, text: "predictions", color: c.muted } } } })} />
                      </div>
                    </section>
                  )}
                </div>
              </div>

              <div className="grid grid-2" style={{ marginTop: "1.1rem" }}>
                <section className="card">
                  <div className="card-head"><h2 className="card-title">Classification report</h2><span className="card-note">{report.labels.length} classes</span></div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th><th>Support</th></tr></thead>
                      <tbody>
                        {report.per_class.map((p) => (
                          <tr key={p.label}><td>{p.label}</td><td className="num">{p.precision.toFixed(3)}</td><td className="num">{p.recall.toFixed(3)}</td><td className="num">{p.f1.toFixed(3)}</td><td className="num">{p.support.toLocaleString()}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
                <section className="card">
                  <div className="card-head"><h2 className="card-title">Evaluation details</h2></div>
                  <table>
                    <tbody>
                      <tr><th scope="row">Model</th><td className="cell-text mono" style={{ fontSize: "0.8rem" }}>{report.model}</td></tr>
                      <tr><th scope="row">Dataset</th><td className="cell-text">{report.dataset.url ? <a href={report.dataset.url} target="_blank" rel="noreferrer">{report.dataset.name}</a> : report.dataset.name} ({report.dataset.split}, {report.dataset.size.toLocaleString()} samples)</td></tr>
                      <tr><th scope="row">Note</th><td className="cell-text">{report.dataset.note}</td></tr>
                      <tr><th scope="row">Evaluated</th><td>{new Date(report.evaluated_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}{report.runtime_s != null ? ` · ${report.runtime_s} s on CPU` : ""}</td></tr>
                    </tbody>
                  </table>
                </section>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}
