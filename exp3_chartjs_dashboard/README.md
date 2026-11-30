# Practical 3 – Sales & Orders Dashboard (Chart.js)

**Aim:** To create an interactive dashboard using Chart.js for displaying dataset statistics through Line and Bar charts.

Kashyap Agravat (92400193036) · Intelligent Web Designing (01AL0501) · Marwadi University

## Dataset

The faculty **sample dataset** for Experiment 3 (not real business data):

| Month | Sales | Orders |
|-------|------:|-------:|
| Jan | 120 | 50 |
| Feb | 150 | 60 |
| Mar | 180 | 75 |
| Apr | 170 | 68 |
| May | 210 | 85 |
| Jun | 240 | 95 |

The small "AI model performance" chart uses the sample metrics from the faculty Chart.js notes
(Accuracy 95, Precision 92, Recall 90, F1-Score 91); they are not from a trained model.

## Features

- **Line chart** (trend over time) and **bar chart** (month-by-month comparison) on two `<canvas>` elements.
  Sales and orders use separate left/right y-axes because their scales differ.
- **Summary cards** computed in JavaScript: total, monthly average, best month, growth from Jan to Jun.
- **Dataset toggle** – Sales / Orders / Both – updates both charts, the cards and the table.
- Titles, legends and tooltips. Hover shows exact values for the month; clicking a legend item hides or shows that series.
- Data table with sales per order and month-on-month change.
- Dark / light theme (charts are re-coloured), responsive layout (`responsive: true`, `maintainAspectRatio: false`).

## Chart.js

`index.html` loads Chart.js **v4.6.2** from the jsDelivr CDN with a Subresource Integrity hash.
If the CDN cannot be reached, `js/main.js` loads the identical local copy in `vendor/chart.umd.min.js`
(SHA-256 `PyiPTyaILCa1iTH7WGqbTzA3C13jjWncAFsL0FsI4RM=`, matching jsDelivr's published hash), so the page also works offline.
Chart.js is MIT-licensed (https://www.chartjs.org).

## Files

```
index.html                 markup: toolbar, stat cards, 3 canvases, data table
css/style.css              design tokens, dashboard grid, responsive rules
js/main.js                 dataset, statistics, chart configuration, toggle, theme
vendor/chart.umd.min.js    local Chart.js 4.6.2
```
