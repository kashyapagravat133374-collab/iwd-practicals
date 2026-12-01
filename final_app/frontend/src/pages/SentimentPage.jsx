import { useEffect, useRef, useState } from "react";
import ScoreBars from "../components/ScoreBars";
import { api } from "../services/api";
import { useApiHealth } from "../hooks/useApiHealth";

const MAX = 1000;
const EXAMPLES = [
  "I really enjoyed this product.",
  "I am very disappointed with this product.",
  "The meeting is scheduled for 3 pm.",
];

export default function SentimentPage({ speech = null }) {
  const { info } = useApiHealth();
  const [text, setText] = useState("");
  const [source, setSource] = useState("text");
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);      // { data, status, ms, live }
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);
  const [recent, setRecent] = useState([]);
  const liveCtrl = useRef(null);

  const trimmed = text.trim();
  const fieldError = !trimmed ? "Please enter some text." : trimmed.length > MAX ? `Text must be at most ${MAX} characters.` : "";

  // Real-time mode: predict while typing (debounced, not saved to the database)
  useEffect(() => {
    if (!live || fieldError) return undefined;
    const timer = setTimeout(async () => {
      liveCtrl.current?.abort();
      const ctrl = new AbortController();
      liveCtrl.current = ctrl;
      try {
        const res = await api.sentiment(trimmed, { save: false, source, signal: ctrl.signal });
        setResult({ ...res, live: true });
        setError("");
      } catch (err) {
        if (err.status !== -1) setError(err.message);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [trimmed, live, source, fieldError]);

  async function analyze(event) {
    event.preventDefault();
    setTouched(true);
    if (fieldError) return;
    liveCtrl.current?.abort();
    setLoading(true);
    setResult(null);          // clear the old result while the request runs
    setError("");
    try {
      const res = await api.sentiment(trimmed, { source });
      setResult({ ...res, live: false });
      setRecent((r) => [res.data, ...r].slice(0, 5));
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function setInput(value, from = "text") {
    setText(value);
    setSource(from);
    setTouched(false);
  }

  const data = result?.data;
  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Practical 6 · Frontend ↔ Flask API{speech ? " · Practical 9 · Voice input" : ""}</p>
        <h1 className="page-title">Sentiment Analysis</h1>
        <p className="page-lead">
          Type or {speech ? "speak " : "paste "}a sentence. React sends it to <span className="mono">POST /api/sentiment</span>,
          the Flask backend runs the Transformer model and the prediction is shown here.
        </p>
      </div>

      <div className="grid split">
        <form className="card" onSubmit={analyze} noValidate>
          <div className="card-head">
            <h2 className="card-title">Your text</h2>
            <span className="card-note">source: {source}</span>
          </div>
          <label className="field-label" htmlFor="text">
            Sentence <span className={`counter ${trimmed.length > MAX ? "over" : ""}`}>{trimmed.length} / {MAX}</span>
          </label>
          <textarea id="text" value={text} placeholder="e.g. The service was excellent."
            aria-invalid={touched && !!fieldError} aria-describedby="text-help text-error"
            onChange={(e) => setInput(e.target.value, source === "voice" && e.target.value ? "voice" : "text")} />
          {touched && fieldError
            ? <p className="field-error" id="text-error">{fieldError}</p>
            : <p className="hint" id="text-help">English text, up to {MAX} characters.</p>}

          {speech && speech({ onText: (t) => setInput(t, "voice"), disabled: loading })}

          <div className="row" style={{ marginTop: "0.9rem" }}>
            <span className="card-note">Examples</span>
            <div className="chips">
              {EXAMPLES.map((e) => (
                <button type="button" className="chip" key={e} onClick={() => setInput(e)}>{e}</button>
              ))}
            </div>
          </div>

          <div className="row" style={{ marginTop: "1.1rem", justifyContent: "space-between" }}>
            <label className="toggle">
              <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} />
              Live prediction while typing
            </label>
            <div className="row">
              <button type="button" className="btn" onClick={() => { setInput(""); setResult(null); setError(""); }}>Clear</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" aria-hidden="true" /> Analyzing…</> : "Analyze"}
              </button>
            </div>
          </div>
          <div aria-live="polite">
            {error && <div className="alert alert-error" role="alert">{error}</div>}
          </div>
        </form>

        <div className="stack">
          <section className="card accent-top" aria-live="polite" aria-busy={loading}>
            <div className="card-head">
              <h2 className="card-title">Prediction</h2>
              {data && <span className="card-note">{result.status} · {result.ms} ms{result.live ? " · live preview" : ` · saved (${info?.storage ?? "store"})`}</span>}
            </div>
            {loading && !data && <p className="result-empty"><span className="spinner" style={{ display: "inline-block", verticalAlign: "-2px" }} /> Analyzing…</p>}
            {!loading && !data && <p className="result-empty">No prediction yet. Enter text and press Analyze.</p>}
            {data && (
              <>
                <p className={`result-label lbl-${data.sentiment}`}>{data.sentiment}</p>
                <p className="result-sub">Confidence {(data.confidence * 100).toFixed(1)} % · model time {data.time_ms} ms</p>
                <ScoreBars scores={data.scores} colorByLabel />
              </>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2 className="card-title">JSON response</h2>
              <span className="card-note">POST /api/sentiment</span>
            </div>
            <pre className="json">{data ? JSON.stringify(data, null, 2) : "{}"}</pre>
          </section>

          {recent.length > 0 && (
            <section className="card">
              <div className="card-head"><h2 className="card-title">This session</h2><span className="card-note">{recent.length} saved</span></div>
              <div className="bars">
                {recent.map((r) => (
                  <div className="row" key={r.id} style={{ justifyContent: "space-between", flexWrap: "nowrap" }}>
                    <span className="cell-text" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.text}</span>
                    <span className={`badge ${r.sentiment}`}>{r.sentiment} {(r.confidence * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
