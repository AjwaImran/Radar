// src/pages/Dashboard.jsx
import { useEffect, useState } from "react";
import { Header, Card, Stats } from "../components/ui";
import { api } from "../lib/api";

export default function Dashboard() {
  const [models, setModels] = useState(null);
  const [drift, setDrift] = useState(null);

  useEffect(() => {
    api.getModels().then(setModels).catch(console.error);
    api.getDriftStatus().then(setDrift).catch(console.error);
  }, []);

  return (
    <>
      <Header title="Main Dashboard" text="System status and live drift monitoring." />
      <div className="body">
        {!models || !drift ? (
          <Card title="Loading...">Ensure the backend is running on port 8000.</Card>
        ) : (
          <>
            <Card title="Model Status">
              <Stats items={Object.keys(models).map(m => [m.toUpperCase(), "Active"])} />
            </Card>
            
            <Card title="ADWIN Drift Monitor">
              <Stats items={[
                ["Events Processed", drift.rows_seen],
                ["Drifts Detected", drift.drift_rows.length]
              ]} />
              {drift.drift_rows.length > 0 && (
                <p style={{ color: "red", marginTop: "10px" }}>
                  <b>⚠ Warning:</b> Drift detected at rows: {drift.drift_rows.join(", ")}
                </p>
              )}
            </Card>
          </>
        )}
      </div>
    </>
  );
}