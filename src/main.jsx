import { BrowserRouter } from "react-router-dom";
import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./styles/theme.css";
import "./styles/atlas.css";
import "./styles/journey.css";
import "./styles/leonardo-direction.css";

const container = document.getElementById("root");
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
const requested = new URLSearchParams(window.location.search).get("lang");
const locale = requested || (localStorage.getItem("language") === "ge" ? "ka" : localStorage.getItem("language") === "ar" ? "ar" : "en");
if (container.hasAttribute("data-rendered") && location.pathname === "/" &&
    document.documentElement.lang === locale && !localStorage.getItem("vtg_analytics_consent")) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
