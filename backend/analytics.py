"""Small, explainable analytics used by the Phase-I prototype.

Model outputs are exploratory because the current training records are synthetic.
They must not be read as live collection alerts or operational predictions.
"""

from collections import defaultdict
from functools import lru_cache

import numpy as np
import torch
from torch import nn
from sklearn.ensemble import IsolationForest
from statsmodels.tsa.arima.model import ARIMA


class WasteLSTM(nn.Module):
    """Small one-layer recurrent model for a beginner-friendly demo pipeline."""

    def __init__(self):
        super().__init__()
        self.recurrent = nn.LSTM(input_size=1, hidden_size=16, batch_first=True)
        self.output = nn.Linear(16, 1)

    def forward(self, sequences):
        values, _ = self.recurrent(sequences)
        return self.output(values[:, -1, :])


@lru_cache(maxsize=4)
def _lstm_forecast(values, horizon):
    """Fit a compact CPU model; cache identical series for refresh responsiveness."""
    series = np.asarray(values, dtype=np.float32)
    scale = float(np.std(series)) or 1.0
    center = float(np.mean(series))
    normalized = (series - center) / scale
    window = 7
    inputs = np.asarray(
        [normalized[index - window:index] for index in range(window, len(normalized))],
        dtype=np.float32,
    )
    targets = np.asarray(normalized[window:], dtype=np.float32).reshape(-1, 1)
    x = torch.from_numpy(inputs).unsqueeze(-1)
    y = torch.from_numpy(targets)
    torch.manual_seed(42)
    model = WasteLSTM()
    optimizer = torch.optim.Adam(model.parameters(), lr=0.015)
    loss_function = nn.MSELoss()
    model.train()
    for _ in range(35):
        optimizer.zero_grad()
        loss = loss_function(model(x), y)
        loss.backward()
        optimizer.step()

    rolling = normalized[-window:].tolist()
    predictions = []
    model.eval()
    with torch.no_grad():
        for _ in range(horizon):
            sequence = torch.tensor(rolling[-window:], dtype=torch.float32).reshape(1, window, 1)
            prediction = float(model(sequence).item())
            predictions.append(max(0.0, prediction * scale + center))
            rolling.append(prediction)
    return tuple(predictions)


def analyze_daily_rows(rows, horizon=7):
    """Return per-stream ARIMA forecasts, a moving-average baseline and anomalies."""
    by_stream = defaultdict(list)
    by_day = defaultdict(float)
    for row in rows:
        by_day[row["day"].isoformat()] += float(row["total_kg"])
        by_stream[row["stream"]].append(
            {"date": row["day"].isoformat(), "kg": float(row["total_kg"])}
        )

    forecasts = []
    anomalies = []
    for stream, points in sorted(by_stream.items()):
        points.sort(key=lambda point: point["date"])
        values = np.asarray([point["kg"] for point in points], dtype=float)
        baseline = float(np.mean(values[-7:])) if len(values) else 0.0
        result = {
            "stream": stream,
            "history_days": int(len(values)),
            "method": "ARIMA(2,1,2)",
            "baseline_method": "last 7-day mean",
            "baseline_kg_per_day": round(baseline, 2),
            "arima_mape_pct": None,
            "baseline_mape_pct": None,
            "forecast": [],
            "model_status": "insufficient_history",
        }
        if len(values) >= 60:
            try:
                holdout_size = min(horizon, 7)
                training_values, holdout_values = values[:-holdout_size], values[-holdout_size:]
                evaluation_model = ARIMA(training_values, order=(2, 1, 2)).fit()
                arima_evaluation = np.maximum(
                    np.asarray(evaluation_model.forecast(holdout_size)), 0
                )
                baseline_evaluation = np.repeat(
                    float(np.mean(training_values[-7:])), holdout_size
                )
                denominator = np.maximum(np.abs(holdout_values), 1e-6)
                result["arima_mape_pct"] = round(
                    float(np.mean(np.abs(holdout_values - arima_evaluation) / denominator) * 100), 2
                )
                result["baseline_mape_pct"] = round(
                    float(np.mean(np.abs(holdout_values - baseline_evaluation) / denominator) * 100), 2
                )

                fitted = ARIMA(values, order=(2, 1, 2)).fit()
                arima_predictions = np.maximum(np.asarray(fitted.forecast(horizon)), 0)
                lstm_predictions = np.asarray(
                    _lstm_forecast(tuple(float(value) for value in values), horizon)
                )
                predictions = (arima_predictions + lstm_predictions) / 2
                last_day = np.datetime64(points[-1]["date"], "D")
                result["forecast"] = [
                    {
                        "date": str(last_day + np.timedelta64(step, "D")),
                        "arima_kg": round(float(arima_prediction), 2),
                        "lstm_kg": round(float(lstm_prediction), 2),
                        "kg": round(float(prediction), 2),
                    }
                    for step, (arima_prediction, lstm_prediction, prediction) in enumerate(
                        zip(arima_predictions, lstm_predictions, predictions), start=1
                    )
                ]
                result["model_status"] = "ok"
                result["method"] = "ARIMA–LSTM ensemble"
            except Exception as error:
                result["model_status"] = "fit_failed"
                result["model_note"] = str(error)[:180]
        forecasts.append(result)

        if len(values) >= 20:
            detector = IsolationForest(
                n_estimators=100, contamination=0.05, random_state=42
            )
            labels = detector.fit_predict(values.reshape(-1, 1))
            scores = detector.decision_function(values.reshape(-1, 1))
            for index, label in enumerate(labels):
                if label == -1:
                    anomalies.append(
                        {
                            "stream": stream,
                            "date": points[index]["date"],
                            "quantity_kg": round(float(values[index]), 2),
                            "score": round(float(scores[index]), 4),
                            "is_synthetic": True,
                        }
                    )

    return {
        "data_notice": "Synthetic demonstration data; outputs are not operational predictions.",
        "forecast_horizon_days": horizon,
        "forecasts": forecasts,
        "anomaly_method": "Isolation Forest",
        "anomalies": anomalies,
        "daily_history": [
            {"date": day, "total_kg": round(total, 2)}
            for day, total in sorted(by_day.items())
        ],
    }
