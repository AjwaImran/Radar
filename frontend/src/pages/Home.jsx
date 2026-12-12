import { Link } from "react-router-dom";
import Radar from "../components/Radar";
import { IconArrow } from "../components/Icons";
import useData from "../lib/useData";

// Ransomware events per family in the drift dataset (from the notebook's class table; they add up to 234,742).
const FAMILIES = [
  ["Medusa", 45825], ["LockBit", 41395], ["Akira", 39075], ["CyberVolk", 31396],
  ["BlackBasta", 28106], ["Lynx", 26125], ["Meow", 22820],
];
const MAX = FAMILIES[0][1];

const STEPS = [
  ["It starts running", "A malicious program launches on a Windows machine and loads the code it needs.", ["Process create", "Image loaded"]],
  ["It sets itself up", "It changes settings and opens channels so it can keep working in the background.", ["Registry value set", "Pipe created"]],
  ["It locks the files", "It rewrites documents again and again and removes the originals.", ["File created", "File delete archived", "File creation time changed"]],
  ["It demands payment", "It drops a note on the machine telling the victim how to pay.", ["File created"]],
];

const NEXT = [
  ["/lab", "Detection Lab", "Paste one event record and see which models call it ransomware."],
  ["/intel", "Threat Intelligence", "Stream events and watch ADWIN notice when the attackers change tactics."],
  ["/models", "Model comparison", "ARF, AdaBoost and Naive Bayes, with and without drift detection, against the paper."],
  ["/dataset", "Dataset overview", "What is inside the RADAR dataset: events, classes, features."],
];

const n = (x) => x?.toLocaleString();

export default function Home() {
  const data = useData("overview.json");
  const d = data?.datasets?.["dataset-drift"];

  return (
    <div className="home">
      <section className="hero">
        <div>
          <h1>Ransomware leaves traces in system logs. RADAR reads them.</h1>
          <p className="lead">
            RADAR watches the events a Windows machine writes while it runs and flags the ones that behave like ransomware.
            It keeps learning as it goes, so it still catches attackers who change their tactics.
          </p>
          <div className="actions">
            <Link className="btn fill" to="/lab">Test a record</Link>
            <Link className="btn" to="/models">See how well it works</Link>
          </div>
          <div className="facts">
            <div><b>{d ? n(d.rows) : "484,753"}</b><span>system events studied</span></div>
            <div><b>7</b><span>ransomware families</span></div>
            <div><b>67</b><span>signals per event</span></div>
          </div>
        </div>
        <Radar />
      </section>

      <section className="sect">
        <h2>What an attack looks like from the inside</h2>
        <p>Ransomware has to touch many files fast, and that is noisy. These are the system events RADAR learns to recognise at each stage. The order is typical, and families differ in the details.</p>
        <div className="chain">
          {STEPS.map(([t, text, logs]) => (
            <div className="step" key={t}>
              <h3>{t}</h3>
              <p>{text}</p>
              <div className="logs">{logs.map((l) => <span key={l}>{l}</span>)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="sect">
        <h2>The threats it was trained on</h2>
        <p>Seven real ransomware families, recorded while they ran. Bars show how many of their events are in the drift dataset.</p>
        <div className="fam">
          {FAMILIES.map(([name, count]) => (
            <div key={name}>
              <b>{name}</b>
              <span className="bar"><i style={{ width: `${(count / MAX) * 100}%` }} /></span>
              <em className="num">{n(count)}</em>
            </div>
          ))}
        </div>
      </section>

      <section className="sect">
        <h2>Explore the system</h2>
        <div className="next">
          {NEXT.map(([to, title, text]) => (
            <Link key={to} to={to}><b>{title}</b><span>{text}</span><IconArrow /></Link>
          ))}
        </div>
      </section>

      <p className="foot">Built on the RADAR dataset and paper: "RADAR: a realistic dataset for advancing ransomware detection", Cybersecurity, Springer 2026.</p>
    </div>
  );
}
