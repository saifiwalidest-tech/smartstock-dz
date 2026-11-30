from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from math import ceil
from random import Random
from statistics import mean, pstdev


@dataclass
class DailyUsage:
    usage_date: date
    used_quantity: int


@dataclass
class ReorderPrediction:
    part_code: str
    predicted_daily_demand: float
    lead_time_days: float
    transport_risk_factor: float
    safety_stock: int
    recommended_reorder_point: int
    demand_volatility: float
    alert_level: str


class ReorderPointPredictor:
    """
    Lightweight forecasting model for the downloadable MVP.

    Production recommendation:
    replace this class with a FastAPI service using scikit-learn, XGBoost,
    Prophet, or a demand-forecasting model trained by part category.
    """

    def __init__(self, history: list[DailyUsage]) -> None:
        if not history:
            raise ValueError("history cannot be empty")

        self.history = sorted(history, key=lambda row: row.usage_date)

    def predict_daily_demand(self, horizon_days: int = 30) -> float:
        quantities = [row.used_quantity for row in self.history]
        last_7 = quantities[-7:] if len(quantities) >= 7 else quantities
        last_30 = quantities[-30:] if len(quantities) >= 30 else quantities
        full_average = mean(quantities)

        weighted_demand = (mean(last_7) * 0.5) + (mean(last_30) * 0.35) + (full_average * 0.15)
        seasonal_factor = self._seasonal_factor(horizon_days)

        return round(max(0.0, weighted_demand * seasonal_factor), 2)

    def calculate_reorder_point(
        self,
        part_code: str,
        lead_time_days: float,
        safety_stock: int,
        transport_risk_factor: float = 1.15,
        current_stock: int | None = None,
    ) -> ReorderPrediction:
        predicted_daily_demand = self.predict_daily_demand()
        adjusted_lead_time = lead_time_days * transport_risk_factor
        recommended_reorder_point = ceil(predicted_daily_demand * adjusted_lead_time + safety_stock)
        volatility = self._demand_volatility()

        alert_level = "LOW"
        if current_stock is not None:
            if current_stock <= recommended_reorder_point * 0.5:
                alert_level = "CRITICAL"
            elif current_stock <= recommended_reorder_point:
                alert_level = "HIGH"
            elif current_stock <= recommended_reorder_point * 1.25:
                alert_level = "MEDIUM"

        return ReorderPrediction(
            part_code=part_code,
            predicted_daily_demand=predicted_daily_demand,
            lead_time_days=lead_time_days,
            transport_risk_factor=transport_risk_factor,
            safety_stock=safety_stock,
            recommended_reorder_point=recommended_reorder_point,
            demand_volatility=volatility,
            alert_level=alert_level,
        )

    def _seasonal_factor(self, horizon_days: int) -> float:
        last_date = self.history[-1].usage_date
        future_months = {(last_date + timedelta(days=offset)).month for offset in range(1, horizon_days + 1)}

        # Biskra industrial operations may face summer heat stress and transport pressure.
        if future_months.intersection({6, 7, 8, 9}):
            return 1.08

        return 1.0

    def _demand_volatility(self) -> float:
        quantities = [row.used_quantity for row in self.history]
        avg = mean(quantities)
        if avg == 0:
            return 0.0

        return round(pstdev(quantities) / avg, 2)


def generate_demo_history(days: int = 120) -> list[DailyUsage]:
    rng = Random(42)
    start = date(2026, 1, 1)
    history: list[DailyUsage] = []

    for index in range(days):
        current_date = start + timedelta(days=index)
        base = 4
        weekly_pressure = 2 if current_date.weekday() in {0, 1, 2} else 0
        maintenance_shutdown = 5 if index in {31, 32, 73, 74, 75} else 0
        random_noise = rng.randint(0, 3)
        used_quantity = base + weekly_pressure + maintenance_shutdown + random_noise
        history.append(DailyUsage(current_date, used_quantity))

    return history


def main() -> None:
    history = generate_demo_history()
    predictor = ReorderPointPredictor(history)
    prediction = predictor.calculate_reorder_point(
        part_code="PUMP-HYD-001",
        lead_time_days=21,
        safety_stock=15,
        transport_risk_factor=1.25,
        current_stock=96,
    )

    print("SAIFIDRIDI STOCK DZ - Reorder Point Prediction")
    print("----------------------------------------")
    print(f"Part code: {prediction.part_code}")
    print(f"Predicted average daily demand: {prediction.predicted_daily_demand}")
    print(f"Lead time days: {prediction.lead_time_days}")
    print(f"Transport risk factor: {prediction.transport_risk_factor}")
    print(f"Safety stock: {prediction.safety_stock}")
    print(f"Demand volatility: {prediction.demand_volatility}")
    print(f"Recommended reorder point: {prediction.recommended_reorder_point}")
    print(f"Alert level: {prediction.alert_level}")


if __name__ == "__main__":
    main()

