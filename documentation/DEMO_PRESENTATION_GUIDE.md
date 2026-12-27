# Presentation guide — Wastewise

## What the prototype demonstrates

Wastewise is a React and Flask prototype backed by PostgreSQL/PostGIS. It summarizes
the four community waste streams, industrial waste, e-waste, and example alerts for
13 Greater Noida units. The analysis page demonstrates daily trends, an ARIMA/LSTM
forecast ensemble beside a last-seven-day mean baseline, Isolation Forest review candidates,
and spatial clusters from PostGIS `ST_ClusterDBSCAN`.

## Start it in two PowerShell windows

For normal use, double-click `Start Dashboard.bat` in the project folder. It
starts whichever local servers are not already running, waits for them, and
opens the browser. If Flask asks for the database password, enter it in the
Flask window. The launcher does not save the password.

The manual steps below are available if the launcher reports a startup error.

Run this once if the daily chart says that history is unavailable:

```powershell
cd "C:\AI-Based Community Waste Analytics Dashboard"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d waste_analytics -f ".\backend\seed_demo_history.sql"
```

Enter the PostgreSQL password at the hidden prompt. The script adds missing
synthetic daily records from 2026-07-04 through 2026-10-31 and preserves existing
rows. It can be run again safely.

In PowerShell window 1, start Flask:

```powershell
cd "C:\AI-Based Community Waste Analytics Dashboard\backend"
.\.venv\Scripts\python.exe app.py
```

Enter the database password at the hidden prompt. Leave Flask running.

In PowerShell window 2, start React:

```powershell
cd "C:\AI-Based Community Waste Analytics Dashboard\frontend"
npm.cmd run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite, normally `http://127.0.0.1:5173/`.

## Suggested 3-minute walkthrough

1. Start on Overview: point out the four waste streams, 13 communities, separate
   industrial/e-waste summaries, bilingual switch, and synthetic-data notice.
2. Open Community breakdown and select another community to compare its four
   recorded stream quantities.
3. Open Analysis: explain the historical line, ARIMA forecast and moving-average
   baseline, Isolation Forest candidates, and PostGIS spatial clusters.
4. Open Alert centre and explain that the seeded alerts are interface examples,
   not live notifications.
5. Close by describing the next data requirement: verified, dated municipal
   collection records for model training and evaluation.

## Be precise about results

Every sample quantity and coordinate is synthetic. The history generator creates
repeatable demonstration data and a deliberately unusual sample day to exercise
the analysis flow. The forecast and anomaly candidates are demonstrations of the
specified methods, not validated predictions or confirmed incidents. Any holdout
MAPE shown is based on synthetic records and is not real-world accuracy. The spatial
clusters use schematic points; they are not official boundaries or operational
hotspots. Do not present MAPE or anomaly precision claims: they need representative
real records and labelled evaluation data.

## Current scope and remaining work

The current project is a working academic prototype, not a production municipal
service. Before claiming an operational system, obtain permissioned real data,
validate model accuracy against holdout periods and labelled incidents, verify
official geospatial boundaries, and document the data source. Full production
deployment, user accounts, live integrations, backups, and operational alert
workflows are outside this presentation build.
