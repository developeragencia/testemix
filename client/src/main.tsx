import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// CRITICAL: Setup error handlers BEFORE React initialization
window.addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
  event.stopPropagation();
  return false;
}, true);

window.addEventListener('error', (event) => {
  event.preventDefault();
  event.stopPropagation();
  return false;
}, true);

createRoot(document.getElementById("root")!).render(<App />);
