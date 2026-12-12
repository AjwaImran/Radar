import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import useData from "../lib/useData";
import { Header, Card, Stats, Tabs } from "../components/ui";
import { TICK, GRID, AXIS, TOOLTIP, BENIGN, RANSOM } from "../lib/chart";

const toRows = (obj) => Object.entries(obj).map(([name, value]) => ({ name, value }));
const n = (x) => x?.toLocaleString() ?? "not available";

const Bars = ({ data, color }) => (
  <ResponsiveContainer width="100%" height={280}>
    <BarChart data={data} layout="vertical">
      <XAxis type="number" tick={TICK} stroke={AXIS} />
      <YAxis type="category" dataKey="name" width={170} tick={TICK} stroke={AXIS}
        tickFormatter={(t) => (t.length > 28 ? t.slice(0, 27) + "…" : t)} />
      <Tooltip {...TOOLTIP} />
      <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} isAnimationActive={false} />
    </BarChart>
  </ResponsiveContainer>
);

export default function Overview() {
  const data = useData("overview.json");
  const [pick, setPick] = useState();
  const names = data ? Object.keys(data.datasets) : [];
  const name = pick ?? names[0];
  const d = data?.datasets[name];
  const classes = d && [{ name: "Benign", value: d.benign }, { name: "Ransomware", value: d.ransomware }];

  return (
    <>
      <Header title="Dataset overview" text="The Windows system events (Sysmon) that RADAR learns from: how many, how balanced, and which signals are used.">
        {d && <Tabs options={names} value={name} onChange={setPick} />}
      </Header>
      <div className="body">
        {data === null && (
          <Card title="No dataset summary yet">
            Run the Colab notebook, copy the downloaded overview.json into public/data, then refresh.
          </Card>
        )}
        {d && (
          <>
            <Stats items={[["Records in file", n(d.rows)], ["Records used", n(d.clean_rows)],
              ["Columns in file", n(d.columns)], ["Model features", n((d.embedded_features ?? 0) + (d.engineered_features ?? 0))],
              ["Duplicate records", n(d.duplicates)]]} />
            <Card title="Event stream, first to last">
              <div className="tape" role="img" aria-label="Share of ransomware events along the stream">
                {d.timeline.map((r, i) => (
                  <i key={i} style={{ "--r": `${r * 100}%` }} title={`Slice ${i + 1}: ${(r * 100).toFixed(1)}% ransomware`} />
                ))}
              </div>
              <div className="key">
                <span><i style={{ background: "var(--benign)" }} />Benign</span>
                <span><i style={{ background: "var(--ransom)" }} />Ransomware</span>
              </div>
            </Card>
            <div className="grid">
              <Card title="Class distribution">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={classes} dataKey="value" innerRadius={65} outerRadius={100} isAnimationActive={false}>
                      <Cell fill={BENIGN} stroke="none" /><Cell fill={RANSOM} stroke="none" />
                    </Pie>
                    <Tooltip {...TOOLTIP} formatter={(v) => v.toLocaleString()} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="key">
                  {classes.map((c, i) => (
                    <span key={c.name}>
                      <i style={{ background: i ? "var(--ransom)" : "var(--benign)" }} />
                      {c.name}: {n(c.value)} ({((c.value / d.rows) * 100).toFixed(2)}%)
                    </span>
                  ))}
                </div>
              </Card>
              <Card title="Most common events"><Bars data={toRows(d.events)} color="#b78ac6" /></Card>
              <Card title="Missing values (%)">
                {Object.values(d.missing).every((v) => v === 0)
                  ? <p>No missing values in the feature columns of the prepared dataset.</p>
                  : <Bars data={toRows(d.missing)} color="#f4b942" />}
              </Card>
              <Card title="Engineered features">
                <div className="chips">{data.features.map((f) => <span key={f}>{f}</span>)}</div>
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}
