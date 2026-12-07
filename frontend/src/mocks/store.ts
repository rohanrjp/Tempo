import { workspaceSchema } from "./schema";
import { activity } from "./activity";
import type { Space, Tenant, Provider, Run } from "../types";
const day = 86400000;
export function seed(t: Tenant, now = Date.now()): Space {
  const offset = t === "Maria" ? 3 : 0;
  return {
    tenantId: t,
    name: t,
    zone: "Australia/Melbourne",
    units: "Kilometres",
    notifications: true,
    scenario: "Normal",
    connections: {
      Spotify: "Connected",
      Strava: offset ? "Reconnect required" : "Connected",
    },
    tracks: [
      "Glass Meridian",
      "Under Current",
      "Coastal Signal",
      "Parallel Lines",
      "Quiet Motion",
      "Air Pressure",
      "North Window",
      "Day Index",
      "Open Circuit",
      "Long Exposure",
      "Tidal Shift",
      "Slow Relay",
    ].map((title, i) => ({
      tenantId: t,
      id: i,
      title,
      artist: ["Field Atlas", "Mira Vale", "Pacific Unit", "Arc Studio"][i % 4],
      source: i % 2 ? "Community radio" : "Listening club",
      date: new Date(now - (i > 9 ? day : 0)).toISOString().slice(0, 10),
      delivery: i % 3 ? "Delivered" : "Pending",
      rating: (i + offset) % 4 ? "Not rated" : "Like",
      history: [],
    })),
    sessions: Array.from({ length: 12 }, (_, i) => ({
      tenantId: t,
      id: i,
      date: new Date(now - (i * 2 + offset) * day).toISOString(),
      type: i % 2 ? "Tempo" : "Easy",
      km: 5 + ((i + offset) % 6),
      seconds: (5 + ((i + offset) % 6)) * (300 + ((i * 13 + offset * 10) % 64)),
      effort: 3 + (i % 5),
      source: i % 3 ? "Independent" : "Strava",
      note: "Even effort on the river loop.",
    })).map((r) => ({ ...r, activity: activity(r) })),
    runs: Array.from({ length: 5 + offset }, (_, i) => ({
      tenantId: t,
      id: i,
      provider: i % 2 ? "Strava" : "Spotify",
      start: now - (i + 1) * day,
      fail: i === 3,
      trigger: "Schedule",
    })),
  };
}
export function status(r: Run, now = Date.now()) {
  const age = now - r.start;
  return age < 1500
    ? "Queued"
    : age < 6500
      ? "Running"
      : r.fail
        ? "Failed"
        : "Succeeded";
}
export function launch(
  s: Space,
  p: Provider,
  fail: boolean,
  parent?: number,
  now = Date.now(),
) {
  if (
    s.runs.some(
      (r) => r.provider === p && ["Queued", "Running"].includes(status(r, now)),
    )
  )
    return;
  s.runs.unshift({
    tenantId: s.tenantId,
    id: Math.max(0, ...s.runs.map((r) => r.id)) + 1,
    start: now,
    fail,
    provider: p,
    trigger: parent === undefined ? "Manual" : "Retry",
    parent,
  });
}
export function connect(
  s: Space,
  p: Provider,
  action: "start" | "approve" | "deny" | "disconnect",
) {
  s.connections[p] = {
    start: "Connecting",
    approve: "Connected",
    deny: "Error",
    disconnect: "Not connected",
  }[action];
}
export const key = (t: Tenant) => "tempo.demo.v1." + t;
export class DemoStorageError extends Error {}

export function read(t: Tenant): Space {
  let raw: string | null;
  try {
    raw = localStorage.getItem(key(t));
    if (raw == null) {
      const initial = seed(t);
      write(initial);
      return initial;
    }
  } catch {
    throw new DemoStorageError("Browser storage is unavailable. Enable it and retry.");
  }

  let saved: Space;
  try {
    saved = workspaceSchema.parse(JSON.parse(raw));
    if (saved.tenantId !== t) throw new Error("Workspace tenant mismatch.");
  } catch {
    throw new DemoStorageError("Saved demo data is damaged or incompatible. Reset to restore the initial workspace.");
  }
  for (const r of saved.sessions)
    if (!r.activity && r.id >= 0 && r.id < 12) r.activity = activity(r);
  return saved;
}
export function write(s: Space) {
  localStorage.setItem(key(s.tenantId), JSON.stringify(s));
}
