import type { Tenant, Space } from "../types";
import { read, write } from "../mocks/store";
export const mock = (import.meta.env.VITE_DATA_MODE ?? "mock") === "mock";
async function api(path: string, method = "GET", body?: unknown) {
  const r = await fetch((import.meta.env.VITE_API_BASE_URL || "/api") + path, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!r.ok) throw Error("Backend request failed (" + r.status + ")");
  return r.status === 204 ? null : r.json();
}
interface Service {
  load: (t: Tenant) => Promise<Space>;
  save: (s: Space) => Promise<void>;
  email: (email: string) => Promise<void>;
}
export const service: Service = mock
  ? {
      load: async (t) => read(t),
      save: async (s) => write(s),
      email: async () => {},
    }
  : {
      load: () => api("/workspace"),
      save: (s) => api("/workspace", "PUT", s),
      email: (email) => api("/auth/email", "POST", { email }),
    };
export const authorize = (p: string) =>
  api("/connections/" + p + "/authorize", "POST");
