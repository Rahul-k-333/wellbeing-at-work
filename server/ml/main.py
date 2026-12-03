
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(
    title="Wellbeing at Work - Burnout Risk API",
    description="Local employee wellbeing risk screening service",
    version="1.0.0"
)


class WellbeingInput(BaseModel):
    stressLevel: int = Field(ge=1, le=10)
    energyLevel: int = Field(ge=1, le=10)
    workload: int = Field(ge=1, le=10)
    hoursWorked: float = Field(ge=0, le=16)
    sleepDuration: float | None = Field(default=None, ge=0, le=12)
    breakDuration: float = Field(ge=0, le=180)
    meetingCount: int = Field(ge=0, le=20)
    wellbeingScore: float = Field(ge=0, le=100)


@app.get("/")
def home():
    return {
        "message": "Burnout Risk Screening API is running"
    }


@app.post("/predict")
def predict_burnout(data: WellbeingInput):

    score = 0
    factors = []

    if data.stressLevel >= 8:
        score += 20
        factors.append("Very high stress")
    elif data.stressLevel >= 6:
        score += 10
        factors.append("Elevated stress")

    if data.energyLevel <= 3:
        score += 20
        factors.append("Very low energy")
    elif data.energyLevel <= 5:
        score += 10
        factors.append("Reduced energy")

    if data.workload >= 8:
        score += 15
        factors.append("Very high workload")
    elif data.workload >= 6:
        score += 8
        factors.append("Elevated workload")

    if data.hoursWorked >= 10:
        score += 15
        factors.append("Long working hours")
    elif data.hoursWorked >= 8:
        score += 8
        factors.append("Extended working hours")

    if data.sleepDuration is not None:
        if data.sleepDuration < 5:
            score += 15
            factors.append("Short sleep duration")
        elif data.sleepDuration < 6:
            score += 8
            factors.append("Below-target sleep duration")

    if data.breakDuration < 15:
        score += 10
        factors.append("Insufficient break time")
    elif data.breakDuration < 30:
        score += 5
        factors.append("Limited break time")

    if data.meetingCount >= 8:
        score += 5
        factors.append("High meeting frequency")

    if data.wellbeingScore <= 40:
        score += 15
        factors.append("Low wellbeing score")
    elif data.wellbeingScore <= 60:
        score += 8
        factors.append("Declining wellbeing score")

    score = min(score, 100)

    if score >= 60:
        risk = "High"
        recommendation = "Consider workload adjustments and additional recovery time."
    elif score >= 30:
        risk = "Moderate"
        recommendation = "Monitor wellbeing and improve daily recovery habits."
    else:
        risk = "Low"
        recommendation = "Continue maintaining healthy work habits."

    return {
        "riskScore": score,
        "riskLevel": risk,
        "contributingFactors": factors,
        "recommendation": recommendation,
        "modelType": "Rule-based screening prototype",
        "disclaimer": "This result is not a medical diagnosis or a validated prediction of burnout."
    }
