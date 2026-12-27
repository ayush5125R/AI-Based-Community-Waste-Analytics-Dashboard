# Flask database endpoint

The Flask service exposes two read-only endpoints:

- `GET /api/summary` returns communities, waste totals, industrial/e-waste totals,
  and alert counts.
- `GET /api/analytics` returns a daily time series, an ARIMA/LSTM forecast
  ensemble beside a last-seven-day mean baseline with a 7-day holdout MAPE
  comparison, Isolation Forest review candidates, and PostGIS
  `ST_ClusterDBSCAN` clusters.

Each endpoint uses a PostgreSQL read-only transaction. The analytics endpoint
requires enough dated records; the optional demo history can be added using
`seed_demo_history.sql` from the project root instructions in
`documentation/DEMO_PRESENTATION_GUIDE.md`.

All supplied values and locations are synthetic demonstration data. Forecasts,
anomaly candidates, and clusters are not validated operational results. MAPE in
this prototype is measured on a synthetic holdout window and is not evidence of
accuracy on real collection data.

## Start Flask

Open PowerShell in this folder. Set the connection settings only if they differ
from the local PostgreSQL defaults, then start the app:

```powershell
$env:PGHOST = "localhost"
$env:PGPORT = "5432"
$env:PGDATABASE = "waste_analytics"
$env:PGUSER = "postgres"
.\.venv\Scripts\python.exe app.py
```

Flask asks for the PostgreSQL password using hidden terminal input. It is held
only in the Flask process memory and is not written to this project. Database
errors appear in the server terminal; the HTTP response does not expose them.

The frontend Vite server proxies `/api` requests to Flask. With both servers
running, open `http://127.0.0.1:5173/` for the dashboard or `/api/summary` and
`/api/analytics` to inspect JSON responses.
