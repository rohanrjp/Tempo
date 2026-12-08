import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Landing from "../features/overview/Landing";
import Auth from "../features/auth/Auth";
import { Shell } from "../components/layout/Shell";
import { mock } from "../services";
import type { Tenant } from "../types";
import "./style.css";
const client = new QueryClient();
class Boundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main>
        <h1>Workspace unavailable</h1>
        <a href="/">Return home</a>
      </main>
    ) : (
      this.props.children
    );
  }
}
function demoSession(tenant?: Tenant | null): string | null {
  try {
    if (tenant === undefined) return sessionStorage.getItem("tempo.demo");
    if (tenant === null) sessionStorage.removeItem("tempo.demo");
    else sessionStorage.setItem("tempo.demo", tenant);
  } catch {
    // Keep the current demo session usable when browser storage is unavailable.
  }
  return null;
}

function App() {
  const nav = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const slug = location.pathname.split("/").filter(Boolean).at(-1);
    const title =
      (
        {
          music: "Running music",
          statistics: "Statistics Lab",
          "sign-in": "Sign in",
          "sign-up": "Private beta",
        } as Record<string, string>
      )[slug ?? ""] ??
      (slug
        ? slug[0].toUpperCase() + slug.slice(1)
        : "Your running soundtrack");
    document.title = `${title} · Tempo`;
    if (!location.hash) window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  const [t, set] = useState<Tenant | null>(() => {
    const v = demoSession();
    return mock && (v === "Maria" || v === "Rohan") ? v : null;
  });
  function enter(t: Tenant) {
    client.clear();
    demoSession(t);
    set(t);
    nav("/app/overview");
  }
  function exit() {
    client.clear();
    demoSession(null);
    set(null);
    nav("/sign-in");
  }
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      {["/sign-in", "/sign-up", "/auth/callback"].map((p) => (
        <Route key={p} path={p} element={<Auth enter={enter} />} />
      ))}
      <Route
        path="/app/*"
        element={
          t || !mock ? (
            <Shell tenant={t ?? "Rohan"} exit={exit} />
          ) : (
            <Navigate to="/sign-in" replace />
          )
        }
      />
      <Route
        path="*"
        element={
          <main>
            <h1>Page not found</h1>
            <Link to="/">Return home</Link>
          </main>
        }
      />
    </Routes>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </Boundary>,
);
