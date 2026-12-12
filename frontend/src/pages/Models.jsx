import { useState } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, ResponsiveContainer,
} from "recharts";
import useData from "../lib/useData";
import { Header, Card, Tabs, Notice } from "../components/ui";
import { TICK, GRID, AXIS, TOOLTIP, LEGEND, SERIES } from "../lib/chart";

const METRICS = [["accuracy", "Accuracy"], ["precision", "Precision"], ["recall", "Recall"], ["f1", "F1-score"], ["f2", "F2-score"]];
const COLORS = SERIES;
const pct = (x) => `${(x * 100).toFixed(2)}%`;
const label = (r) => `${r.model} ${r.adwin ? "with" : "without"} ADWIN`;
const short = (r) => `${r.model} ${r.adwin ? "+ADWIN" : ""}`.trim();

// What the paper reports in its text (figures 8 and 10), as "share of ransomware events".
const PAPER = [
  { text: "Imbalanced 5%: GNB without ADWIN finds", dataset: "dataset-imbalanced-5", model: "GNB", adwin: false, paper: "7.2% of ransomware", value: "caught" },
  { text: "Imbalanced 5%: GNB with ADWIN finds", dataset: "dataset-imbalanced-5", model: "GNB", adwin: true, paper: "98% of ransomware", value: "caught" },
  { text: "Imbalanced 5%: AdaBoost without ADWIN misses", dataset: "dataset-imbalanced-5", model: "AdaBoost", adwin: false, paper: "9.2% of ransomware", value: "missed" },
  { text: "Imbalanced 5%: AdaBoost with ADWIN misses", dataset: "dataset-imbalanced-5", model: "AdaBoost", adwin: true, paper: "1% of ransomware", value: "missed" },
  { text: "Drift: GNB without ADWIN misses", dataset: "dataset-drift", model: "GNB", adwin: false, paper: "82% of ransomware", value: "missed" },
  { text: "Drift: ARF with ADWIN misses", dataset: "dataset-drift", model: "ARF", adwin: true, paper: "under 1% of ransomware", value: "missed" },
];

function Matrix({ run }) {
  const c = run.confusion;
  const cell = (v, total, good) => (
    <div className={`cell ${good ? "good" : "bad"}`}>
      {v.toLocaleString()}<br /><small>{total ? pct(v / total) : "0%"}</small>
    </div>
  );
  return (
    <Card title={label(run)}>
      <div className="matrix">
        <span /><b>Said goodware</b><b>Said ransomware</b>
        <b>Goodware</b>{cell(c.tn, c.tn + c.fp, true)}{cell(c.fp, c.tn + c.fp, false)}
        <b>Ransomware</b>{cell(c.fn, c.fn + c.tp, false)}{cell(c.tp, c.fn + c.tp, true)}
      </div>
    </Card>
  );
}

export default function Models() {
  const data = useData("results.json");
  const [pick, setPick] = useState();
  const [timeline, setTimeline] = useState("accuracy_timeline");

  const runs = data?.runs ?? [];
  const sets = [...new Set(runs.map((r) => r.dataset))];
  const set = pick ?? sets[0];
  const current = runs.filter((r) => r.dataset === set);
  const hasF2Timeline = runs.some((r) => r.f2_timeline);
  const lineRuns = current.filter((r) => r[timeline]);
  const lineData = lineRuns.length
    ? lineRuns[0][timeline].map((_, i) => Object.fromEntries([["w", i + 1], ...lineRuns.map((r) => [short(r), r[timeline][i]])]))
    : [];

  const find = (dataset, model, adwin) => runs.find((r) => r.dataset === dataset && r.model === model && r.adwin === adwin);
  const ours = (p) => {
    const r = find(p.dataset, p.model, p.adwin);
    if (!r) return "not run yet";
    const { tp, fn } = r.confusion;
    const rate = p.value === "caught" ? tp / (tp + fn) : fn / (tp + fn);
    return `${(rate * 100).toFixed(1)}% of ransomware`;
  };

  return (
    <>
      <Header title="Model comparison" text="Three detectors, each scored event by event: it predicts first and learns afterwards. ADWIN is the drift alarm that tells a model the attackers have changed.">
        {sets.length > 0 && <Tabs options={sets} value={set} onChange={setPick} />}
      </Header>
      <div className="body">
        {data === null && (
          <Notice kind="warn">results/results.json was not found. Run the notebook in notebooks/ to create it.</Notice>
        )}
        {data?.meta?.note && <Notice kind="info">{data.meta.note}</Notice>}
        {current.length > 0 && (
          <>
            <Card title="Scores">
              <div className="scroll">
                <table className="right">
                  <thead><tr><th>Model</th>{METRICS.map(([k, t]) => <th key={k}>{t}</th>)}</tr></thead>
                  <tbody>
                    {current.map((r) => (
                      <tr key={label(r)}><td>{label(r)}</td>{METRICS.map(([k]) => <td key={k}>{pct(r[k])}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title="Performance comparison">
              <ResponsiveContainer width="100%" height={360}>
                <BarChart data={current.map((r) => ({ ...r, name: short(r) }))}>
                  <CartesianGrid vertical={false} stroke={GRID} />
                  <XAxis dataKey="name" tick={TICK} stroke={AXIS} />
                  <YAxis domain={[0, 1]} tick={TICK} stroke={AXIS} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
                  <Tooltip {...TOOLTIP} formatter={pct} /><Legend {...LEGEND} />
                  {METRICS.map(([k, t], i) => <Bar key={k} dataKey={k} name={t} fill={COLORS[i]} isAnimationActive={false} />)}
                </BarChart>
              </ResponsiveContainer>
            </Card>
            {lineRuns.length > 0 && (
              <Card title="Score along the event stream">
                {hasF2Timeline && (
                  <div className="tabs" style={{ marginBottom: 12 }}>
                    {[["accuracy_timeline", "Accuracy"], ["f2_timeline", "F2-score"]].map(([k, t]) => (
                      <button key={k} className="btn" aria-pressed={timeline === k} onClick={() => setTimeline(k)}>{t}</button>
                    ))}
                  </div>
                )}
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={lineData} margin={{ bottom: 26 }}>
                    <CartesianGrid vertical={false} stroke={GRID} />
                    <XAxis dataKey="w" tick={TICK} stroke={AXIS} label={{ value: "Stream position (120 windows)", position: "insideBottom", offset: -4, fill: "#a898ae", fontSize: 12 }} />
                    <YAxis domain={[0, 1]} tick={TICK} stroke={AXIS} tickFormatter={(v) => `${Math.round(v * 100)}%`} />
                    <Tooltip {...TOOLTIP} formatter={(v) => (v == null ? "no ransomware in window" : pct(v))} /><Legend {...LEGEND} verticalAlign="top" height={30} />
                    {lineRuns.map((r, i) => (
                      <Line key={short(r)} dataKey={short(r)} stroke={COLORS[i % COLORS.length]} dot={false} strokeWidth={1.8}
                        connectNulls isAnimationActive={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            )}
            <div className="grid">{current.map((r) => <Matrix key={label(r)} run={r} />)}</div>
            <Card title="This project against the paper">
              <p className="muted" style={{ marginTop: 0 }}>
                Paper values are read from the text of the RADAR paper. Rows marked "not run yet" need the notebook's ADWIN runs.
              </p>
              <div className="scroll">
                <table>
                  <thead><tr><th>Experiment</th><th>Paper</th><th>This project</th></tr></thead>
                  <tbody>
                    {PAPER.map((p) => (
                      <tr key={p.text}><td>{p.text}</td><td>{p.paper}</td><td>{ours(p)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </>
  );
}
