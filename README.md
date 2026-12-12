# RADAR: ransomware detection with online machine learning

Course project for Cyber Security. It reproduces the experiments of the paper
*RADAR: a realistic dataset for advancing ransomware detection* (Cybersecurity, Springer, 2026) and wraps the trained models in a
web application.

- Models: Adaptive Random Forest, AdaBoost with Hoeffding Trees, Gaussian Naive Bayes, each with and without ADWIN drift detection
- Data: RADAR Sysmon events (drift, imbalanced 5% and imbalanced 10% datasets), 67 features per event
- Web application: dataset overview, model comparison, detection lab, live drift monitor

## Repository layout

```
notebooks/   RADAR_Complete.ipynb   data preparation, all model runs, results export
backend/     FastAPI service        main.py, requirements.txt, models/ (5 pickled models)
frontend/    React application      pages, components, package.json
results/     files the web app reads: overview.json, results.json, samples.json, figures/
data/        dataset location (not in git, see data/README.md)
docs/        API.md and project documents
```

## Run the web application

Two terminals.

```bash
# 1. backend (Python 3.13 recommended; River must be 0.27.0)
cd backend
python -m venv venv
venv\Scripts\activate            # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000
```

```bash
# 2. frontend (Node.js 18 or newer)
cd frontend
npm install
npm run dev
```

Open the address printed by the second command (normally http://localhost:5173). The sidebar shows whether the backend is online.

## Reproduce the results

1. Put the three dataset archives in one folder (see `data/README.md`).
2. Open `notebooks/RADAR_Complete.ipynb` in Google Colab and run it from top to bottom. The model runs take several hours; finished runs are saved, so the notebook can be run again after a disconnect.
3. Copy `overview.json`, `results.json` and `samples.json` (downloaded at the end) into `results/` and refresh the web application.

`results/samples.json` feeds the sample buttons in Detection Lab and Threat Intelligence. Without it those buttons are disabled and the pages explain why.

## Known limitations

- The web application accepts the dataset's encoded numeric features. Raw log text cannot be scored because the authors' FastText model was not published.
- The deployed models were trained on `dataset-imbalanced-10` (ARF also on the other two datasets); their predictions on sample records come from the same dataset and do not measure generalisation.
- The 19 engineered features are taken from the authors' files and verified against them; they are not recomputed from raw logs.
- ADWIN for AdaBoost and GNB is our implementation (reset on drift), because River offers no built-in detector for them.
