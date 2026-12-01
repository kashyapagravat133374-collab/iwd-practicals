import { useEffect, useRef, useState } from "react";
import ScoreBars from "../components/ScoreBars";
import { api } from "../services/api";

// Practical 8: upload an image, validate it in the browser, send it to
// POST /api/classify as multipart/form-data and show the top-k classes.
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

export function validateImage(file) {
  if (!file) return "Choose an image first.";
  if (!TYPES.includes(file.type)) return "Only JPG, PNG or WEBP images are allowed.";
  if (file.size > MAX_MB * 1024 * 1024) return `Image must be at most ${MAX_MB} MB (this one is ${(file.size / 1048576).toFixed(1)} MB).`;
  return "";
}

export default function ImagePage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [topK, setTopK] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [drag, setDrag] = useState(false);
  const input = useRef(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function pick(f) {
    setResult(null);
    const problem = validateImage(f);
    setError(problem);
    if (problem) { setFile(null); setPreview(""); return; }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function classify() {
    const problem = validateImage(file);
    if (problem) { setError(problem); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      setResult(await api.classify(file, { topK }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const data = result?.data;
  const scores = data ? Object.fromEntries(data.top_k.map((p) => [p.label, p.confidence])) : null;

  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Practical 8 · Image classification</p>
        <h1 className="page-title">Image Classification</h1>
        <p className="page-lead">
          Upload a photo and a pretrained MobileNetV2 (ImageNet, 1000 classes) running on the
          Flask server returns the most likely classes with their confidence.
        </p>
      </div>

      <div className="grid split">
        <section className="card">
          <div className="card-head">
            <h2 className="card-title">Upload</h2>
            <span className="card-note">JPG · PNG · WEBP · max {MAX_MB} MB</span>
          </div>
          <div
            className={`dropzone${drag ? " drag" : ""}`}
            role="button" tabIndex={0}
            onClick={() => input.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          >
            {preview
              ? <img src={preview} alt="Selected upload preview" className="preview" />
              : <p><strong>Drop an image here</strong><br />or click to choose a file</p>}
          </div>
          <input ref={input} id="image-input" type="file" accept={TYPES.join(",")} hidden
                 onChange={(e) => { pick(e.target.files[0]); e.target.value = ""; }} />
          {file && <p className="card-note" style={{ marginTop: "0.6rem" }}>{file.name} · {(file.size / 1024).toFixed(0)} KB · {file.type}</p>}
          <div className="row" style={{ justifyContent: "space-between", marginTop: "1rem" }}>
            <label className="field-label" style={{ margin: 0, display: "inline-flex", alignItems: "center", gap: "0.5rem", whiteSpace: "nowrap" }}>
              Top-k
              <select value={topK} onChange={(e) => setTopK(Number(e.target.value))} className="select">
                {[1, 3, 5, 10].map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </label>
            <div className="row">
              <button type="button" className="btn" onClick={() => { setFile(null); setPreview(""); setResult(null); setError(""); }}>Clear</button>
              <button type="button" className="btn btn-primary" onClick={classify} disabled={loading || !file}>
                {loading ? <><span className="spinner" /> Classifying…</> : "Classify image"}
              </button>
            </div>
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
        </section>

        <div className="stack">
          <section className="card accent-top" aria-live="polite" aria-busy={loading}>
            <div className="card-head">
              <h2 className="card-title">Prediction</h2>
              {data && <span className="card-note">{result.status} · {result.ms} ms · {data.saved ? "saved" : "not saved"}</span>}
            </div>
            {loading && <p className="result-empty"><span className="spinner" style={{ display: "inline-block", verticalAlign: "-2px" }} /> Running MobileNetV2…</p>}
            {!loading && !data && <p className="result-empty">No prediction yet. Choose an image and press Classify.</p>}
            {data && (
              <>
                <p className="result-label" style={{ textTransform: "capitalize" }}>{data.label}</p>
                <p className="result-sub">Confidence {(data.confidence * 100).toFixed(1)} % · {data.image.width}×{data.image.height} {data.image.format} · model time {data.time_ms} ms</p>
                <ScoreBars scores={scores} />
              </>
            )}
          </section>
          <section className="card">
            <div className="card-head">
              <h2 className="card-title">JSON response</h2>
              <span className="card-note">POST /api/classify</span>
            </div>
            <pre className="json">{data ? JSON.stringify(data, null, 2) : "{}"}</pre>
          </section>
        </div>
      </div>
    </>
  );
}
