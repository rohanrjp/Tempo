import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
export function Appearance() {
  const [dark, set] = useState(
    () =>
      localStorage.getItem("tempo.theme") === "dark" ||
      (!localStorage.getItem("tempo.theme") &&
        matchMedia("(prefers-color-scheme: dark)").matches),
  );
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("tempo.theme", dark ? "dark" : "light");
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
