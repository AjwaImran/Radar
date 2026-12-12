import { useEffect, useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { api } from "../lib/api";
import { Mark, IconHome, IconData, IconModels, IconStatus, IconLab, IconIntel } from "./Icons";

const NAV = [
  { to: "/", label: "Home", icon: IconHome },
  { to: "/dataset", label: "Dataset overview", icon: IconData },
  { to: "/models", label: "Model comparison", icon: IconModels },
  { to: "/dashboard", label: "Main Dashboard", icon: IconStatus },
  { to: "/lab", label: "Detection Lab", icon: IconLab },
  { to: "/intel", label: "Threat Intelligence", icon: IconIntel },
];

export default function Layout() {
  const [online, setOnline] = useState(null);
  useEffect(() => {
    api.health().then(() => setOnline(true)).catch(() => setOnline(false));
  }, []);

  return (
    <div className="shell">
      <aside className="side">
        <Link to="/" className="brand"><Mark />RADAR</Link>
        <nav aria-label="Main">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end><Icon />{label}</NavLink>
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
