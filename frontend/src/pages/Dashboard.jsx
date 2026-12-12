import { useEffect, useState } from "react";
import { Header, Card, Stats, Notice } from "../components/ui";
import { api } from "../lib/api";

export default function Dashboard() {
  const [models, setModels] = useState(null);
  const [drifts, setDrifts] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getModels()
      .then(async (m) => {
        setModels(m);
        const rows = await Promise.all(Object.keys(m).map((n) => api.driftStatus(n)));
        setDrifts(Object.fromEntries(rows.map((r) => [r.model, r])));
      })
      .catch((e) => setError(e.message));
  }, []);

  const names = models ? Object.keys(models) : [];
  const events = Object.values(drifts).reduce((s, d) => s + d.rows_seen, 0);
  const driftCount = Object.values(drifts).reduce((s, d) => s + d.drift_rows.length, 0);

  return (
    <>
      <Header title="Main dashboard" text="The detectors the backend is running right now, and how many events and drift alarms each one has seen." />
      <div className="body">
        {error && <Notice kind="error">{error}</Notice>}
        {models && (
          <>
            <Stats items={[["Models loaded", names.length], ["Events received", events], ["Drifts detected", driftCount]]} />
            <Card title="Models">
              <div className="scroll">
                <table>
                  <thead><tr><th>Name</th><th>Type</th><th>Trained on</th><th>Features</th><th>Events</th><th>Drifts</th></tr></thead>
                  <tbody>
                    {names.map((n) => (
                      <tr key={n}>
                        <td><b>{n}</b></td><td>{models[n].type}</td><td>{models[n].trained_on.replace("dataset-", "")}</td>
                        <td>{models[n].features}</td>
                        <td>{drifts[n]?.rows_seen ?? 0}</td><td>{drifts[n]?.drift_rows.length ?? 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title="How the pieces fit">
              <p style={{ margin: 0 }}>
                Detection Lab predicts one record. Threat Intelligence sends events with their true labels so ADWIN can watch the error rate.
                The counters above reset when the backend restarts.
              </p>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
