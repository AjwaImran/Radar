
import pickle

class AdaBoostPredictor:
    """Loads a saved AdaBoost + Hoeffding Trees model and predicts one record (dict of 67 features)."""
    def __init__(self, path):
        with open(path, "rb") as fh:
            blob = pickle.load(fh)
        self.model, self.columns = blob["model"], blob["columns"]

    def _clean(self, record):
        missing = [c for c in self.columns if c not in record]
        if missing:
            raise ValueError(f"Missing features: {missing[:5]}")
        return {c: float(record[c]) for c in self.columns}

    def predict(self, record):
        # only predicts, the model is not updated
        proba = self.model.predict_proba_one(self._clean(record))
        p1 = float(proba.get(1, 0.0))
        return {"label": int(p1 >= 0.5),
                "name": "ransomware" if p1 >= 0.5 else "goodware",
                "ransomware_probability": round(p1, 4)}

    def predict_and_learn(self, record, label):
        out = self.predict(record)
        self.model.learn_one(self._clean(record), int(label))
        return out
