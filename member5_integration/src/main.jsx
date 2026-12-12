import Dashboard from "./pages/Dashboard";
import DetectionLab from "./pages/DetectionLab";
import ThreatIntel from "./pages/ThreatIntel";
import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/atkinson-hyperlegible/400.css";
import "@fontsource/atkinson-hyperlegible/700.css";
import "./theme.css";
import Layout from "./components/Layout";
import Overview from "./pages/Overview";
import Models from "./pages/Models";

// Member 5: add new pages here and in NAV (components/Layout.jsx).
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="models" element={<Models />} />
        
        {/* YOUR NEW ROUTES */}
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="lab" element={<DetectionLab />} />
        <Route path="intel" element={<ThreatIntel />} />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  </HashRouter>
);