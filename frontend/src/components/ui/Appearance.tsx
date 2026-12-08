import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
export function Appearance() {
  const [dark, set] = useState(() => {
    try {
      const saved = localStorage.getItem("tempo.theme");
      return saved
        ? saved === "dark"
        : matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return matchMedia("(prefers-color-scheme: dark)").matches;
    }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try {
      localStorage.setItem("tempo.theme", dark ? "dark" : "light");
    } catch {
      /* Theme remains usable without storage. */
    }
  }, [dark]);
  return (
    <button
      className="appearance"
      aria-label={"Switch to " + (dark ? "light" : "dark") + " mode"}
      title={"Switch to " + (dark ? "light" : "dark") + " mode"}
      onClick={() => set(!dark)}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
