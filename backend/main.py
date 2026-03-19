from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="PitchVision API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent

pitch_model = joblib.load(BASE_DIR / "pitch_model.pkl")
zone_model = joblib.load(BASE_DIR / "zone_model.pkl")

stand_encoder = joblib.load(BASE_DIR / "stand_encoder.pkl")
throws_encoder = joblib.load(BASE_DIR / "throws_encoder.pkl")
pitch_encoder = joblib.load(BASE_DIR / "pitch_encoder.pkl")
zone_encoder = joblib.load(BASE_DIR / "zone_encoder.pkl")


@app.get("/")
def home():
    return {"message": "PitchVision API Running ⚾"}


@app.get("/predict")
def predict(
    balls: int,
    strikes: int,
    outs: int,
    inning: int,
    stand: str,
    throws: str
):
    stand_val = stand_encoder.transform([stand])[0]
    throws_val = throws_encoder.transform([throws])[0]

    input_data = pd.DataFrame([{
        "balls": balls,
        "strikes": strikes,
        "outs_when_up": outs,
        "inning": inning,
        "stand_encoded": stand_val,
        "throws_encoded": throws_val
    }])

    pitch_pred = pitch_model.predict(input_data)[0]
    zone_pred = zone_model.predict(input_data)[0]

    pitch_probs = pitch_model.predict_proba(input_data)[0]
    zone_probs = zone_model.predict_proba(input_data)[0]

    pitch_label = pitch_encoder.inverse_transform([pitch_pred])[0]
    zone_label = zone_encoder.inverse_transform([zone_pred])[0]

    pitch_probabilities = {
        label: round(float(prob) * 100, 2)
        for label, prob in zip(pitch_encoder.classes_, pitch_probs)
    }

    zone_probabilities = {
        label: round(float(prob) * 100, 2)
        for label, prob in zip(zone_encoder.classes_, zone_probs)
    }

    return {
        "pitch_prediction": pitch_label,
        "pitch_confidence": round(float(max(pitch_probs)) * 100, 2),
        "zone_prediction": zone_label,
        "zone_confidence": round(float(max(zone_probs)) * 100, 2),
        "pitch_probabilities": pitch_probabilities,
        "zone_probabilities": zone_probabilities
    }