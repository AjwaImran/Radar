# RADAR Backend API (version 4)

Base URL `http://localhost:8000`. Interactive documentation: `http://localhost:8000/docs`.
Models are pickled with River 0.27.0, so the backend must run with exactly that version.

## Models

| API name | Type | Trained on |
|---|---|---|
| `arf` | Adaptive Random Forest | dataset-imbalanced-10 |
| `arf-imbalanced-5` | Adaptive Random Forest | dataset-imbalanced-5 |
| `arf-drift` | Adaptive Random Forest | dataset-drift |
| `adaboost` | AdaBoost with Hoeffding Trees | dataset-imbalanced-10 |
| `gnb` | Gaussian Naive Bayes | dataset-imbalanced-10 |

## Endpoints

| Endpoint | Method | Purpose |
|---|---|---|
| `/health` | GET | Backend status and loaded models |
| `/models` | GET | Models with type, feature count and training dataset |
| `/features` | GET | The 67 feature names in model order |
| `/preprocess` | POST | Turns empty or non-numeric values into 0. Returns `features_present` and `enough_data` (false when more than 5 of the 67 features are missing) |
| `/predict/{model}` | POST | Predicts one record. Does not update the model or ADWIN |
| `/event` | POST | Predicts one record, compares it with the true `label` (0 or 1) and updates that model's ADWIN detector |
| `/drift/status?model=arf` | GET | Events seen and the event numbers where drift was found |
| `/drift/reset?model=arf` | POST | Clears the detector of one model |
| `/drift` | POST | Runs ADWIN on a list of 0/1 errors |
| `/comparison` | GET | Contents of `results/results.json` |

## Request and response examples

`POST /predict/arf` with `{"features": {"<feature name>": 0.0, "...": 0.0}}` (all 67 numeric features):

```json
{"model": "arf", "label": 0, "name": "goodware", "ransomware_probability": 0.0956}
```

`POST /event` with `{"model": "arf", "features": {...}, "label": 1}`:

```json
{"model": "arf", "prediction": 0, "error": 1, "ransomware_probability": 0.12, "drift_detected": false, "row": 1}
```

## Errors

| Code | Meaning |
|---|---|
| 400 | Features are missing; the message names some of them |
| 404 | Unknown model name |
| 422 | Wrong value type (for example text where a number is required, or a label other than 0 or 1) |

## Limits

- The API accepts the dataset's **encoded numeric features** only. Raw Sysmon text would need the authors' FastText model, which was not published.
- ADWIN state is kept in memory and resets when the server restarts.
- CORS allows `localhost` and `127.0.0.1` on any port.
