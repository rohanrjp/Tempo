import { useEffect, useState } from "react";
import { mock } from "../../services";
import { status } from "../../mocks/store";
import type { Run } from "../../types";

export function isRunActive(run: Run, now = Date.now()) {
  const state = status(run, now);
  return state === "Queued" || state === "Running";
}

export function useRunClock(runs: readonly Run[]) {
  const [, refresh] = useState(0);
  const active = mock && runs.some((run) => isRunActive(run));

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => refresh((tick) => tick + 1), 250);
    return () => window.clearInterval(timer);
  }, [active]);

  return Date.now();
}
