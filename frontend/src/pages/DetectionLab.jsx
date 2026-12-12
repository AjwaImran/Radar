import { useEffect, useState } from "react";
import { Header, Card, Notice } from "../components/ui";
import { IconShieldAlert, IconShieldOk } from "../components/Icons";
import useData from "../lib/useData";
import { api } from "../lib/api";

const pct = (x) => `${(x * 100).toFixed(1)}%`;

const Verdict = ({ r }) => {
  const bad = r.label === 1;
  return (
    <div className={`vp ${bad ? "threat" : "clear"}`}>
      <span style={{ color: bad ? "var(--ransom)" : "var(--benign)" }}>{bad ? <IconShieldAlert /> : <IconShieldOk />}</span>
      <div>
        <h3>{bad ? "Ransomware detected" : "Looks like normal activity"}</h3>
        <p>{r.name === "goodware" ? "Goodware" : "Ransomware"}: {pct(r.ransomware_probability)} ransomware probability</p>
      </div>
    </div>
  );
};

export default function DetectionLab() {
  const samples = useData("samples.json");
  const [models, setModels] = useState(null);
  const [model, setModel] = useState("arf");
  const [text, setText] = useState("");
  const [known, setKnown] = useState(null);
  const [result, setResult] = useState(null);
  const [all, setAll] = useState(null);
  const [error, setError] = useState(null);
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.getModels().then(setModels).catch((e) => setError(e.message));
  }, []);

  const reset = () => { setResult(null); setAll(null); setError(null); setNote(null); };

  const pick = (kind) => {
    const list = samples?.[kind];
    if (!list?.length) return;
    setText(JSON.stringify(list[Math.floor(Math.random() * list.length)], null, 2));
    setKnown(kind);
    reset();
  };

  const onFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setText(await file.text());
    setKnown(null);
    reset();
  };

  const features = () => {
    let obj;
    try { obj = JSON.parse(text); } catch { throw new Error("The record is not valid JSON."); }
    return obj.features ?? obj;
  };

  const predictWith = async (name, pre) => api.predict(name, pre.features);

  const run = async (everyModel) => {
    reset();
    setBusy(true);
    try {
      if (!text.trim()) throw new Error("Load a sample or upload a JSON record first.");
      const pre = await api.preprocess(features());
      if (!pre.enough_data) {
        throw new Error(`Only ${pre.features_present} of 67 features were found, so a prediction would not mean anything. Send all 67 numeric features (see the sample record).`);
      }
      if (pre.warnings.length) setNote(`${pre.warnings.length} empty or non-numeric values were set to 0.`);
      if (everyModel) {
        const names = Object.keys(models);
        const out = await Promise.all(names.map((n) => predictWith(n, pre)));
        setAll(out);
      } else {
        setResult(await predictWith(model, pre));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const noSamples = samples === null;

  return (
    <>
      <Header title="Detection Lab" text="Give a detector one system event and see whether it calls it ransomware. A record is a set of 67 numeric signals." />
      <div className="body">
        {noSamples && (
          <Notice kind="warn">
            results/samples.json was not found, so the sample buttons are off. Create it with the last section of the notebook, or upload your own JSON record.
          </Notice>
        )}
        <Card title="1. Choose a record">
          <div className="actions">
            <button className="btn ransom" disabled={noSamples} onClick={() => pick("ransomware")}>Load a ransomware sample</button>
            <button className="btn benign" disabled={noSamples} onClick={() => pick("goodware")}>Load a goodware sample</button>
            <label className="btn">Upload JSON<input type="file" accept=".json" onChange={onFile} hidden /></label>
          </div>
          <div className={`scanwrap${busy ? " busy" : ""}`}><textarea className="field" value={text} spellCheck={false}
            onChange={(e) => { setText(e.target.value); setKnown(null); }}
            placeholder='{"@timestamp": 1729097071.5, "event.code": 11, ...}' aria-label="Record as JSON" /></div>
          {known && <p className="muted" style={{ margin: 0 }}>This sample comes from the dataset and is labelled <b>{known}</b>.</p>}
        </Card>

        <Card title="2. Run the detection">
          <div className="actions">
            <select className="field" value={model} onChange={(e) => setModel(e.target.value)} aria-label="Model">
              {(models ? Object.keys(models) : [model]).map((m) => (
                <option key={m} value={m}>{m}{models?.[m] ? ` (${models[m].type}, ${models[m].trained_on.replace("dataset-", "")})` : ""}</option>
              ))}
            </select>
            <button className="btn fill" disabled={busy || !models} onClick={() => run(false)}>{busy ? "Scanning" : "Run detection"}</button>
            <button className="btn" disabled={busy || !models} onClick={() => run(true)}>Compare all models</button>
          </div>
        </Card>

        {error && <Notice kind="error">{error}</Notice>}
        {note && <Notice kind="warn">{note}</Notice>}

        {result && (
          <Card title={`Result from ${result.model}`}>
            <Verdict r={result} />
            <div className="meter" aria-hidden="true"><i style={{ width: pct(result.ransomware_probability) }} /></div>
            {known && (
              <p className="muted" style={{ margin: 0 }}>
                {(result.label === 1) === (known === "ransomware") ? "The model agrees with the sample's label." : "The model disagrees with the sample's label."}
              </p>
            )}
          </Card>
        )}

        {all && (
          <Card title="All models on this record">
            <div className="scroll">
              <table>
                <thead><tr><th>Model</th><th>Verdict</th><th>Probability</th></tr></thead>
                <tbody>
                  {all.map((r) => (
                    <tr key={r.model}>
                      <td>{r.model}</td>
                      <td><span className={`pill ${r.label === 1 ? "ransom" : "benign"}`}>{r.name}</span></td>
                      <td>{pct(r.ransomware_probability)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
