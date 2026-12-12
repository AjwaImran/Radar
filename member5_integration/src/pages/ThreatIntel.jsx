// src/pages/ThreatIntel.jsx
import { useState } from "react";
import { Header, Card } from "../components/ui";
import { api } from "../lib/api";

export default function ThreatIntel() {
  const [log, setLog] = useState([]);

  const sendEvent = async (label) => {
    try {
      const res = await api.sendEvent("arf", {}, label);
      setLog((prev) => [res, ...prev]);
    } catch (err) {
      alert("Backend offline.");
    }
  };

  return (
    <>
      <Header title="Threat Intelligence" text="Simulate live events to trigger ADWIN drift detection." />
      <div className="body">
        <Card title="Send Live Event">
          <button className="btn" onClick={() => sendEvent(1)} style={{ marginRight: "10px", backgroundColor: "#c23b55" }}>
            Simulate Ransomware
          </button>
          <button className="btn" onClick={() => sendEvent(0)} style={{ backgroundColor: "#2f7d6b" }}>
            Simulate Goodware
          </button>
        </Card>

        <Card title="Event History">
          <table style={{ width: "100%", textAlign: "left" }}>
            <thead>
              <tr>
                <th>Row</th>
                <th>Prediction</th>
                <th>Error</th>
                <th>Drift</th>
              </tr>
            </thead>
            <tbody>
              {log.map((evt, i) => (
                <tr key={i}>
                  <td>{evt.row}</td>
                  <td>{evt.prediction === 1 ? "Ransomware" : "Goodware"}</td>
                  <td>{evt.error}</td>
                  <td style={{ color: evt.drift_detected ? "red" : "green", fontWeight: "bold" }}>
                    {evt.drift_detected ? "DRIFT" : "No"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}