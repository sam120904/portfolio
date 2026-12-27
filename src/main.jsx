import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
const Page = location.pathname.startsWith("/admin")
  ? lazy(() => import("./admin/Admin"))
  : lazy(() => import("./Public"));
import "./index.css";
import "./engineering.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  </StrictMode>,
);
