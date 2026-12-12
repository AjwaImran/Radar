import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import "@fontsource/chakra-petch/500.css";
import "@fontsource/chakra-petch/600.css";
import "@fontsource/chakra-petch/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "./theme.css";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Overview from "./pages/Overview";
import Models from "./pages/Models";
import Dashboard from "./pages/Dashboard";
import DetectionLab from "./pages/DetectionLab";
import ThreatIntel from "./pages/ThreatIntel";

// To add a page: create it in src/pages, add a Route here and an entry in NAV (components/Layout.jsx).
createRoot(document.getElementById("root")).render(
  <HashRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="dataset" element={<Overview />} />
        <Route path="models" element={<Models />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="lab" element={<DetectionLab />} />
        <Route path="intel" element={<ThreatIntel />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  </HashRouter>
);
