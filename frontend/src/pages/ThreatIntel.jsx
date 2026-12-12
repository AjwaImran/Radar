import { useEffect, useRef, useState } from "react";
import { Header, Card, Stats, Notice } from "../components/ui";
import useData from "../lib/useData";
import { api } from "../lib/api";

const pct = (x) => `${(x * 100).toFixed(1)}%`;

export default function ThreatIntel() {
  const samples = useData("samples.json");
  const [models, setModels] = useState(null);
  const [model, setModel] = useState("arf");
  const [log, setLog] = useState([]);
  const [status, setStatus] = useState({ rows_seen: 0, drift_rows: [] });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const counter = useRef(0);
  const cancel = useRef(false);

  const refresh = (m) => api.driftStatus(m).then(setStatus);

  useEffect(() => {
    api.getModels().then(setModels).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    setLog([]);
    api.driftStatus(model).then(setStatus).catch((e) => setError(e.message));
  }, [model]);

  const send = async (kind, flip = false) => {
    const list = samples[kind];
    const record = list[counter.current++ % list.length];
    const trueLabel = kind === "ransomware" ? 1 : 0;
    const res = await api.sendEvent(model, record, flip ? 1 - trueLabel : trueLabel);
    setLog((prev) => [{ ...res, kind, flipped: flip }, ...prev].slice(0, 60));
  };

  const guard = async (fn) => {
    setError(null);
    setBusy(true);
    try { await fn(); await refresh(model); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const demo = () => guard(async () => {
    cancel.current = false;
    for (let i = 0; i < 300 && !cancel.current; i++) {
      await send(i % 4 === 3 ? "ransomware" : "goodware", i >= 150);
    }
  });

  const reset = () => guard(async () => { await api.resetDrift(model); setLog([]); });

  if (samples === null) {
    return (
      <>
        <Header title="Threat Intelligence" text="Send events to a detector and watch ADWIN, the drift alarm, look for a sudden rise in its mistakes." />
        <div className="body">
          <Notice kind="warn">results/samples.json was not found. Create it with the last section of the notebook, then refresh this page.</Notice>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Threat Intelligence" text="Send events to a detector and watch ADWIN, the drift alarm, look for a sudden rise in its mistakes." />
      <div className="body">
        {error && <Notice kind="error">{error}</Notice>}
        <Card title="Send events">
          <div className="actions">
            <select className="field" value={model} onChange={(e) => setModel(e.target.value)} aria-label="Model">
              {(models ? Object.keys(models) : [model]).map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <button className="btn ransom" disabled={busy || !samples} onClick={() => guard(() => send("ransomware"))}>Send a ransomware event</button>
            <button className="btn benign" disabled={busy || !samples} onClick={() => guard(() => send("goodware"))}>Send a goodware event</button>
            <button className="btn fill" disabled={busy || !samples} onClick={demo}>Run drift demo</button>
            {busy && <button className="btn" onClick={() => { cancel.current = true; }}>Stop</button>}
            <button className="btn" disabled={busy} onClick={reset}>Reset monitor</button>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>
            The drift demo sends 300 sample events. After the first 150, the true labels are deliberately flipped, so the model's errors jump and ADWIN should report drift.
          </p>
        </Card>

        <Card title="ADWIN monitor">
          <Stats items={[["Events seen", status.rows_seen], ["Drifts detected", status.drift_rows.length],
            ["Errors in the list below", log.filter((e) => e.error).length]]} />
          {log.length > 0 && (
            <div className="pulse" role="img" aria-label="Recent events: green correct, red wrong, amber drift alarm">
              {[...log].reverse().map((e) => <i key={e.row} className={e.drift_detected ? "drift" : e.error ? "bad" : ""} title={`Event ${e.row}`} />)}
            </div>
          )}
          {status.drift_rows.length > 0 && (
            <p style={{ margin: "14px 0 0" }}><b>Drift detected at events:</b> {status.drift_rows.join(", ")}</p>
          )}
        </Card>

        <Card title="Latest events">
          {log.length === 0 ? <p className="muted" style={{ margin: 0 }}>No events yet. Send one above.</p> : (
            <div className="scroll tall">
              <table>
                <thead><tr><th>Event</th><th>True label</th><th>Model said</th><th>Probability</th><th>Wrong?</th><th>Drift</th></tr></thead>
                <tbody>
                  {log.map((e) => (
                    <tr key={e.row}>
                      <td>{e.row}</td>
                      <td>{e.kind}{e.flipped && <span className="tag">flipped</span>}</td>
                      <td>{e.prediction === 1 ? "ransomware" : "goodware"}</td>
                      <td>{pct(e.ransomware_probability)}</td>
                      <td>{e.error ? "yes" : "no"}</td>
                      <td>{e.drift_detected ? <span className="pill drift">drift</span> : "no"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
