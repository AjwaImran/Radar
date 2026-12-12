"""RADAR backend: serves the trained ransomware detectors and an ADWIN drift monitor.

Run from this folder:  uvicorn main:app --port 8000
Interactive docs:      http://localhost:8000/docs
"""
import json
import logging
import pickle
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from river import drift

log = logging.getLogger("radar")
BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
RESULTS_DIR = BASE_DIR.parent / "results"

# API name -> (pickle file, dataset the model was trained on)
MODEL_FILES = {
    "arf": ("arf_dataset-imbalanced-10_deploy.pkl", "dataset-imbalanced-10"),
    "arf-imbalanced-5": ("arf_dataset-imbalanced-5_deploy.pkl", "dataset-imbalanced-5"),
    "arf-drift": ("arf_dataset-drift_deploy.pkl", "dataset-drift"),
    "adaboost": ("adaboost_dataset-imbalanced-10.pkl", "dataset-imbalanced-10"),
    "gnb": ("gnb_dataset-imbalanced-10.pkl", "dataset-imbalanced-10"),
}
MIN_FEATURES_PRESENT = 62  # /preprocess reports how many of the 67 were really supplied


def load_models():
    models = {}
    for name, (file, dataset) in MODEL_FILES.items():
        path = MODEL_DIR / file
        if not path.exists():
            log.warning("Model file missing, skipping %s: %s", name, path)
            continue
        with open(path, "rb") as fh:
            blob = pickle.load(fh)
        blob["dataset"] = dataset
        models[name] = blob
    if not models:
        raise RuntimeError(f"No model files found in {MODEL_DIR}")
    return models


MODELS = load_models()
COLUMNS = next(iter(MODELS.values()))["columns"]
for _name, _blob in MODELS.items():
    if _blob["columns"] != COLUMNS:
        raise RuntimeError(f"Model {_name} uses a different feature order")

app = FastAPI(title="RADAR Backend", version="4.0")
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_methods=["*"],
    allow_headers=["*"],
)

# One ADWIN detector per model, kept in memory (reset when the server restarts).
DRIFT = {}


def drift_state(model: str):
    if model not in DRIFT:
        DRIFT[model] = {"detector": drift.ADWIN(), "rows": 0, "drifts": []}
    return DRIFT[model]


def get_model(name: str):
    if name not in MODELS:
        raise HTTPException(404, f"Unknown model. Use one of: {', '.join(MODELS)}")
    return MODELS[name]


def probability(blob, features: Dict[str, float]) -> float:
    missing = [c for c in blob["columns"] if c not in features]
    if missing:
        raise HTTPException(400, f"Missing {len(missing)} features, for example: {missing[:5]}")
    x = {c: float(features[c]) for c in blob["columns"]}
    return float(blob["model"].predict_proba_one(x).get(1, 0.0))


class Record(BaseModel):
    features: Dict[str, float]


class RawRecord(BaseModel):
    features: Dict[str, Optional[Any]]


class ErrorStream(BaseModel):
    errors: List[Literal[0, 1]]


class Event(BaseModel):
    model: str = "arf"
    features: Dict[str, float]
    label: Literal[0, 1]  # true label: 1 = ransomware, 0 = goodware


@app.get("/health")
def health():
    return {"status": "ok", "models": list(MODELS)}


@app.get("/models")
def model_info():
    return {
        name: {"type": type(b["model"]).__name__, "features": len(b["columns"]), "trained_on": b["dataset"]}
        for name, b in MODELS.items()
    }


@app.get("/features")
def features():
    return {"features": COLUMNS}


@app.post("/preprocess")
def preprocess(rec: RawRecord):
    out, warnings = {}, []
    for c in COLUMNS:
        v = rec.features.get(c)
        if v is None or v == "":
            out[c] = 0.0
            warnings.append(f"{c}: empty, set to 0")
            continue
        try:
            out[c] = float(v)
        except (TypeError, ValueError):
            out[c] = 0.0
            warnings.append(f"{c}: not a number, set to 0")
    present = len(COLUMNS) - len(warnings)
    return {"features": out, "warnings": warnings, "features_present": present,
            "enough_data": present >= MIN_FEATURES_PRESENT}


@app.post("/predict/{model_name}")
def predict(model_name: str, rec: Record):
    p1 = probability(get_model(model_name), rec.features)
    return {
        "model": model_name,
        "label": int(p1 >= 0.5),
        "name": "ransomware" if p1 >= 0.5 else "goodware",
        "ransomware_probability": round(p1, 4),
    }


@app.post("/event")
def event(ev: Event):
    p1 = probability(get_model(ev.model), ev.features)
    pred = int(p1 >= 0.5)
    error = int(pred != ev.label)
    state = drift_state(ev.model)
    state["rows"] += 1
    state["detector"].update(error)
    drift_now = bool(state["detector"].drift_detected)
    if drift_now:
        state["drifts"].append(state["rows"])
    return {
        "model": ev.model,
        "prediction": pred,
        "error": error,
        "ransomware_probability": round(p1, 4),
        "drift_detected": drift_now,
        "row": state["rows"],
    }


@app.get("/drift/status")
def drift_status(model: str = "arf"):
    get_model(model)
    state = drift_state(model)
    return {"model": model, "rows_seen": state["rows"], "drift_rows": state["drifts"]}


@app.post("/drift/reset")
def drift_reset(model: str = "arf"):
    get_model(model)
    DRIFT.pop(model, None)
    return {"model": model, "rows_seen": 0, "drift_rows": []}


@app.post("/drift")
def drift_check(body: ErrorStream):
    detector = drift.ADWIN()
    points = []
    for i, e in enumerate(body.errors):
        detector.update(e)
        if detector.drift_detected:
            points.append(i)
    return {"count": len(points), "drift_points": points}


@app.get("/comparison")
def comparison():
    path = RESULTS_DIR / "results.json"
    if not path.exists():
        raise HTTPException(404, "results/results.json not found. Run the notebook first.")
    with open(path) as fh:
        return json.load(fh)
