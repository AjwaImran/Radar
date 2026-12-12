// src/pages/DetectionLab.jsx
import { useState } from "react";
import { Header, Card } from "../components/ui";
import { api } from "../lib/api";

export default function DetectionLab() {
  const [fileData, setFileData] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [model, setModel] = useState("arf");

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setFileData(parsed.features || parsed);
      setError(null);
    } catch (err) {
      setError("Invalid JSON file.");
    }
  };

  const runPrediction = async () => {
    if (!fileData) return setError("Please upload a file first.");
    try {
      setError(null);
      const clean = await api.preprocess(fileData);
      setWarnings(clean.warnings);
      const pred = await api.predict(model, clean.features);
      setResult(pred);
    } catch (err) {
      setError("Prediction failed. Check if all 67 features are present.");
    }
  };

  return (
    <>
      <Header title="Detection Lab" text="Upload a JSON record to test the models." />
      <div className="body">
        <Card title="1. Upload Data">
          <input type="file" accept=".json" onChange={handleUpload} style={{ marginBottom: "15px" }} />
          
          <br />
          <label>Select Model: </label>
          <select value={model} onChange={(e) => setModel(e.target.value)} style={{ padding: "5px", marginBottom: "15px" }}>
            <option value="arf">Adaptive Random Forest</option>
            <option value="adaboost">AdaBoost</option>
            <option value="gnb">Gaussian Naive Bayes</option>
          </select>
          
          <br />
          <button className="btn" onClick={runPrediction} style={{ padding: "10px 20px" }}>
            Run Detection
          </button>
        </Card>

        {error && <Card title="Error"><p style={{ color: "red" }}>{error}</p></Card>}

        {warnings.length > 0 && (
          <Card title="Data Warnings">
            <ul>{warnings.map((w, i) => <li key={i} style={{ color: "orange" }}>{w}</li>)}</ul>
          </Card>
        )}

        {result && (
          <Card title="Prediction Result">
            <h3 style={{ color: result.label === 1 ? "red" : "green" }}>
              {result.label === 1 ? "🔴 Ransomware Detected" : "🟢 Goodware"}
            </h3>
            <p>Probability: {(result.ransomware_probability * 100).toFixed(2)}%</p>
          </Card>
        )}
      </div>
    </>
  );
}