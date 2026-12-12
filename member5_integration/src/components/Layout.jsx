import { NavLink, Outlet } from "react-router-dom";

const NAV = [
  { to: "/", label: "Dataset overview" },
  { to: "/models", label: "Model comparison" },
  { to: "/dashboard", label: "Main Dashboard" },
  { to: "/lab", label: "Detection Lab" },
  { to: "/intel", label: "Threat Intelligence" },
];

export default function Layout() {
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">RADAR</div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end>{n.label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
