import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

// Practical 12: prediction history stored in MongoDB (GET / DELETE /api/predictions).
const TABS = [["", "All"], ["sentiment", "Sentiment"], ["image", "Image"]];

export default function HistoryPage() {
  const [type, setType] = useState("");
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setItems(null);
    try {
      const res = await api.predictions(`?limit=100${type ? `&type=${type}` : ""}`);
      setItems(res.data.items); setError("");
    } catch (e) {
      setItems([]); setError(e.message);
    }
  }, [type]);

  useEffect(() => { load(); }, [load]);

  async function remove(id) {
    setBusy(id);
    try {
      await api.deletePrediction(id);
      setItems((list) => list.filter((d) => d.id !== id));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Practical 12 · MongoDB history</p>
        <h1 className="page-title">Prediction History</h1>
        <p className="page-lead">Saved sentiment and image predictions, newest first.</p>
      </div>
      <section className="card">
        <div className="card-head">
          <div className="row" role="tablist" aria-label="Filter by type">
            {TABS.map(([value, label]) => (
              <button key={label} type="button" role="tab" aria-selected={type === value}
                className={`chip ${type === value ? "chip-on" : ""}`} onClick={() => setType(value)}>{label}</button>
            ))}
          </div>
          <span className="card-note">GET /api/predictions{type ? `?type=${type}` : ""} · {items ? items.length : "…"} items</span>
        </div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {items === null && <p className="result-empty"><span className="spinner" style={{ display: "inline-block", verticalAlign: "-2px" }} /> Loading…</p>}
        {items && items.length === 0 && !error && <p className="result-empty">No predictions saved yet.</p>}
        {items && items.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>Type</th><th>Input</th><th>Result</th><th className="num">Confidence</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {items.map((d) => (
                  <tr key={d.id}>
                    <td className="nowrap">{new Date(d.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                    <td>{d.type}{d.source === "voice" ? " · voice" : ""}</td>
                    <td className="cell-text">{d.input}</td>
                    <td><span className={`badge ${d.label}`}>{d.label}</span></td>
                    <td className="num">{(d.confidence * 100).toFixed(1)} %</td>
                    <td><button type="button" className="btn btn-sm btn-danger" disabled={busy === d.id} onClick={() => remove(d.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
