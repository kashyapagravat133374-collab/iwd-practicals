# Intelligent Web Designing (01AL0501) – Practicals

Kashyap Agravat · Enrolment 92400193036 · Class 5EQ1 · Marwadi University · 2026-27

| No. | Practical | Folder / link |
|-----|-----------|---------------|
| 1 | Git repository and responsive AI Project Portfolio on GitHub Pages | Live: https://kashyapagravat133374-collab.github.io/ai-project-portfolio/ |
| 2 | Responsive UI that dynamically updates text from user input (JavaScript) | [`exp2_dynamic_text/`](exp2_dynamic_text/) |
| 3 | Interactive Line and Bar chart dashboard with Chart.js | [`exp3_chartjs_dashboard/`](exp3_chartjs_dashboard/) |
| 4 | Flask REST API serving a machine learning model (Iris, Random Forest) | [`exp4_flask_ml_api/`](exp4_flask_ml_api/) |
| 5 | Flask / FastAPI sentiment analysis API (Transformer, 3 classes) | [`exp5_sentiment_api/`](exp5_sentiment_api/) |
| 6–12 | Intelligent Web App: React frontend ↔ Flask API, performance dashboard, image classification, voice input, deployment config, Docker, final dashboard + MongoDB history | [`final_app/`](final_app/) |

Open `index.html` for a landing page that links all practicals. Practical 4 needs Python and a
running Flask server; see [`exp4_flask_ml_api/README.md`](exp4_flask_ml_api/README.md).

## Run locally

Practicals 1–3 need no build step. Either open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

## Structure

```
index.html                  landing page
assets/style.css            landing page styles (shared design tokens)
exp2_dynamic_text/          Practical 2 (index.html, css/style.css, js/main.js, README.md)
exp3_chartjs_dashboard/     Practical 3 (… plus vendor/chart.umd.min.js)
exp4_flask_ml_api/          Practical 4 (Flask API, model, tests, Postman collection, frontend/)
exp5_sentiment_api/         Practical 5 (Flask + FastAPI sentiment API, tests, Postman collection)
final_app/                  Practicals 6-12 (backend/, frontend/, Docker, deployment files)
screenshots/                QA screenshots at 1280, 768 and 390 px, light and dark
```

All the pages share the dark-first look of the Practical 1 portfolio (Inter, Space Grotesk and
JetBrains Mono; cyan–violet accent; glass cards) and the same theme key in `localStorage`
(`portfolio-theme`).
