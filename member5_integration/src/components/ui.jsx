// Reusable pieces. Member 5 should use these instead of making new ones.
export const Header = ({ title, text, children }) => (
  <header className="top">
    <div><h1>{title}</h1><p>{text}</p></div>
    {children}
  </header>
);

export const Card = ({ title, children }) => (
  <section className="card">{title && <h2>{title}</h2>}{children}</section>
);

export const Stats = ({ items }) => (
  <div className="stats">
    {items.map(([label, value]) => (
      <div className="stat" key={label}><b>{value}</b><span>{label}</span></div>
    ))}
  </div>
);

export const Tabs = ({ options, value, onChange }) => (
  <div className="tabs">
    {options.map((o) => (
      <button key={o} className="btn" aria-pressed={o === value} onClick={() => onChange(o)}>
        {o.replace("dataset-", "")}
      </button>
    ))}
  </div>
);
