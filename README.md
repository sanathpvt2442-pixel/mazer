# Insight — Mazer Operations Dashboard

A responsive, data-driven admin dashboard customized on top of **Mazer**, the open-source Bootstrap 5 admin template.

## What I changed

- Reworked the dashboard into an operations overview with a compact sidebar and responsive top navigation.
- Added KPI cards for revenue, orders, active customers and conversion rate.
- Added interactive revenue and sales-channel charts using Chart.js.
- Loaded dashboard content asynchronously from `data/dashboard.json` using the Fetch API.
- Added live order search, status filtering and CSV export.
- Added a light/dark theme toggle and responsive layouts for mobile, tablet and desktop.
- Kept sample data separate from presentation logic so it can be replaced by a real API later.

## Tech stack

- Mazer UI template
- Bootstrap 5
- HTML5 and custom CSS
- Vanilla JavaScript (ES6)
- Fetch API and JSON
- Chart.js

## Run locally

Because the dashboard loads JSON with `fetch()`, run it through a local development server rather than opening `index.html` directly.

### Option 1: VS Code Live Server
1. Open the project folder in VS Code.
2. Start the folder with the Live Server extension.
3. Open the local URL shown by Live Server.

### Option 2: Python
From this folder, run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Data flow

1. `assets/js/app.js` requests `data/dashboard.json`.
2. The response is parsed into a JavaScript object.
3. Rendering functions map the JSON values into KPI cards, charts, the order table and customer list.
4. Search and status controls filter the in-memory order collection without another network request.
5. Export converts the order collection into CSV in the browser.

To connect a backend later, replace `DATA_URL` in `assets/js/app.js` with the API endpoint and keep the response fields consistent with `data/dashboard.json`.

## Project structure

```text
.
├── index.html
├── assets/
│   ├── css/custom.css
│   └── js/app.js
├── data/dashboard.json
└── README.md
```

## Mazer attribution and license

This project uses the open-source [Mazer Bootstrap 5 Admin Dashboard](https://github.com/zuramai/mazer). Mazer is distributed under the MIT License. The custom dashboard layout, styles, data and JavaScript in this repository are the project-specific additions.

## Notes

- All figures and customer/order records are fictional sample data for demonstration.
- Mazer and Chart.js assets are loaded from public CDNs, so an internet connection is required when viewing the dashboard.
