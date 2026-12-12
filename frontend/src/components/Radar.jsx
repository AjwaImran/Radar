// Decorative radar. Each dot lights up when the sweep passes it (same 6 s period as the CSS sweep).
const PERIOD = 6;
// angle in degrees clockwise from the top, r = share of the radius
const BLIPS = [
  { a: 28, r: 0.62, hot: "Akira" }, { a: 112, r: 0.5, hot: "LockBit" }, { a: 204, r: 0.7, hot: "Medusa" },
  { a: 286, r: 0.42, hot: "Lynx" }, { a: 332, r: 0.76, hot: "Meow" },
  { a: 12, r: 0.3 }, { a: 62, r: 0.82 }, { a: 85, r: 0.24 }, { a: 140, r: 0.72 }, { a: 168, r: 0.38 },
  { a: 190, r: 0.2 }, { a: 238, r: 0.6 }, { a: 262, r: 0.8 }, { a: 304, r: 0.7 }, { a: 350, r: 0.5 },
];

export default function Radar() {
  return (
    <div className="radar-box">
      <div className="radar" role="img" aria-label="Radar sweep: teal dots are normal activity, red dots are ransomware behaviour">
        <span className="ring a" /><span className="ring b" /><span className="ring c" /><span className="cross" />
        <div className="sweep" />
        {BLIPS.map((b, i) => {
          const rad = (b.a * Math.PI) / 180;
          return (
            <span key={i} className={`blip${b.hot ? " hot" : ""}${Math.sin(rad) < 0 ? " l" : ""}`}
              style={{
                left: `${50 + b.r * 50 * Math.sin(rad)}%`, top: `${50 - b.r * 50 * Math.cos(rad)}%`,
                "--d": `${(b.a / 360) * PERIOD}s`,
              }}>
              {b.hot && <b>{b.hot}</b>}
            </span>
          );
        })}
      </div>
      <p className="radar-caption">Illustration: the sweep scans a stream of system events. Teal is normal activity, red is ransomware behaviour.</p>
    </div>
  );
}
