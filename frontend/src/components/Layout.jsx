import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { api } from "../lib/api";

const NAV = [
  { to: "/", label: "Dataset overview" },
  { to: "/models", label: "Model comparison" },
  { to: "/dashboard", label: "Main Dashboard" },
  { to: "/lab", label: "Detection Lab" },
  { to: "/intel", label: "Threat Intelligence" },
];

export default function Layout() {
  const [online, setOnline] = useState(null);
  useEffect(() => {
    api.health().then(() => setOnline(true)).catch(() => setOnline(false));
  }, []);

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">RADAR</div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>
          ))}
        </nav>
        <div className="backend">
          <i className={online ? "on" : online === false ? "off" : ""} />
          {online ? "Backend online" : online === false ? "Backend offline" : "Checking backend"}
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
