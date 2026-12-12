import os, pickle, json
from typing import Dict, List
from fastapi import FastAPI, HTTPException 
from pydantic import BaseModel
from river import drift

MODEL_DIR = "models"
RESULTS_DIR = "results"

def load_pkl(name):
    with open(os.path.join(MODEL_DIR, name), "rb") as f:
        return pickle.load(f)

MODELS = {
    "arf": load_pkl("arf_dataset-imbalanced-10_deploy.pkl"),
    "adaboost": load_pkl("adaboost_dataset-imbalanced-10.pkl"),
    "gnb": load_pkl("gnb_dataset-imbalanced-10.pkl"),
}

app = FastAPI(title="RADAR Backend")

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Record(BaseModel):
    features: Dict[str, float]

class ErrorStream(BaseModel):
    errors: List[int]

@app.get("/models")
def model_info():
    return {
        name: {"type": type(b["model"]).__name__, "features": len(b["columns"])}
        for name, b in MODELS.items()
    }

@app.post("/predict/{model_name}")
def predict(model_name: str, rec: Record):
    if model_name not in MODELS:
        raise HTTPException(404, "Unknown model. Use: arf, adaboost, gnb")
    blob = MODELS[model_name]
    missing = [c for c in blob["columns"] if c not in rec.features]
    if missing:
        raise HTTPException(400, f"Missing features: {missing[:5]}")
    x = {c: rec.features[c] for c in blob["columns"]}
    p1 = float(blob["model"].predict_proba_one(x).get(1, 0.0))
    return {
        "model": model_name,
        "label": int(p1 >= 0.5),
        "name": "ransomware" if p1 >= 0.5 else "goodware",
        "ransomware_probability": round(p1, 4),
    }

@app.get("/comparison")
def comparison():
    out = {}
    for f in ["arf_results.json", "member3_results.json"]:
        path = os.path.join(RESULTS_DIR, f)
        if os.path.exists(path):
            with open(path) as fh:
                out[f] = json.load(fh)
    return out

@app.post("/drift")
def drift_check(body: ErrorStream):
    detector = drift.ADWIN()
    points = []
    for i, e in enumerate(body.errors):
        detector.update(e)
        if detector.drift_detected:
            points.append(i)
    return {"count": len(points), "drift_points": points}
# ---- Live event stream + ADWIN (point 6) ----
ADWIN_STATE = {"detector": drift.ADWIN(), "rows": 0, "drifts": []}

class Event(BaseModel):
    model: str = "arf"
    features: Dict[str, float]
    label: int   # true label: 1 = ransomware, 0 = goodware

@app.post("/event")
def event(ev: Event):
    if ev.model not in MODELS:
        raise HTTPException(404, "Unknown model. Use: arf, adaboost, gnb")
    blob = MODELS[ev.model]
    missing = [c for c in blob["columns"] if c not in ev.features]
    if missing:
        raise HTTPException(400, f"Missing features: {missing[:5]}")
    x = {c: ev.features[c] for c in blob["columns"]}
    p1 = float(blob["model"].predict_proba_one(x).get(1, 0.0))
    pred = int(p1 >= 0.5)
    error = int(pred != ev.label)

    ADWIN_STATE["rows"] += 1
    ADWIN_STATE["detector"].update(error)
    drift_now = bool(ADWIN_STATE["detector"].drift_detected)
    if drift_now:
        ADWIN_STATE["drifts"].append(ADWIN_STATE["rows"])

    return {
        "model": ev.model,
        "prediction": pred,
        "error": error,
        "ransomware_probability": round(p1, 4),
        "drift_detected": drift_now,
        "row": ADWIN_STATE["rows"],
    }

@app.get("/drift/status")
def drift_status():
    return {"rows_seen": ADWIN_STATE["rows"], "drift_rows": ADWIN_STATE["drifts"]}

@app.get("/features")
def features():
    return {"features": MODELS["arf"]["columns"]}
from typing import Any, Optional

class RawRecord(BaseModel):
    features: Dict[str, Optional[Any]]

@app.post("/preprocess")
def preprocess(rec: RawRecord):
    cols = MODELS["arf"]["columns"]
    out, warnings = {}, []
    for c in cols:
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
    return {"features": out, "warnings": warnings}