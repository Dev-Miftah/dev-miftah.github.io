import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Upright weight axis only — no italics are used anywhere on the page
import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";

import "./app/theme.css";
import "./app/global.css";

import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
