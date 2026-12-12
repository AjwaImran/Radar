import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer } from "recharts";
import useData from "../lib/useData";
import { Header, Card, Tabs } from "../components/ui";

const METRICS = [["accuracy", "Accuracy"], ["precision", "Precision"], ["recall", "Recall"], ["f1", "F1-score"], ["f2", "F2-score"]];
const COLORS = ["#3b1f3f", "#8a5f91", "#2f7d6b", "#e3a72f", "#c23b55"];
const pct = (x) => `${(x * 100).toFixed(2)}%`;
const label = (r) => `${r.model} ${r.adwin ? "with" : "without"} ADWIN`;

function Matrix({ run }) {
  const c = run.confusion;
  const cell = (v, total, good) => (
    <div className="cell" style={{ background: good ? "var(--benign)" : "var(--ransom)" }}>
      {v.toLocaleString()}<br /><small>{total ? pct(v / total) : "0%"}</small>
    </div>
  );
  return (
    <Card title={label(run)}>
      <div className="matrix">
        <span /><b>Said benign</b><b>Said ransomware</b>
        <b>Benign</b>{cell(c.tn, c.tn + c.fp, true)}{cell(c.fp, c.tn + c.fp, false)}
        <b>Ransom</b>{cell(c.fn, c.fn + c.tp, false)}{cell(c.tp, c.fn + c.tp, true)}
      </div>
    </Card>
  );
}

export default function Models() {
  const data = useData("results.json");
  const [pick, setPick] = useState();
  const sets = data ? [...new Set(data.runs.map((r) => r.dataset))] : [];
  const set = pick ?? sets[0];
  const runs = data?.runs.filter((r) => r.dataset === set) ?? [];

  return (
    <>
      <Header title="Model comparison" text="ARF, AdaBoost and Gaussian Naive Bayes, with and without ADWIN drift detection.">
        {sets.length > 0 && <Tabs options={sets} value={set} onChange={setPick} />}
      </Header>
      <div className="body">
        {(data === null || data?.runs.length === 0) && (
          <Card title="No model results yet">
            Members 2 and 3 create results.json with evaluation_helper.py. Put it in public/data, then refresh.
          </Card>
        )}
        {runs.length > 0 && (
          <>
            <Card title="Scores">
              <div className="scroll">
                <table>
                  <thead><tr><th>Model</th>{METRICS.map(([k, t]) => <th key={k}>{t}</th>)}</tr></thead>
                  <tbody>
                    {runs.map((r) => (
                      <tr key={label(r)}><td>{label(r)}</td>{METRICS.map(([k]) => <td key={k}>{pct(r[k])}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title="Performance comparison">
              <ResponsiveContainer width="100%" height={360}>
                <BarChart data={runs.map((r) => ({ ...r, name: `${r.model} ${r.adwin ? "+ADWIN" : ""}` }))}>
                  <CartesianGrid vertical={false} stroke="#ddd5e0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 1]} tickFormatter={(v) => `${v * 100}%`} />
                  <Tooltip formatter={pct} /><Legend />
                  {METRICS.map(([k, t], i) => <Bar key={k} dataKey={k} name={t} fill={COLORS[i]} isAnimationActive={false} />)}
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <div className="grid">{runs.map((r) => <Matrix key={label(r)} run={r} />)}</div>
          </>
        )}
      </div>
    </>
  );
}
