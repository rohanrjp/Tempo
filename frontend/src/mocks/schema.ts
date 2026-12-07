import { z } from "zod";
import type { Space } from "../types";

const tenant = z.enum(["Rohan", "Maria"]);
const identity = { tenantId: tenant, id: z.number() };
const provider = z.enum(["Spotify", "Strava"]);
const connection = z.enum([
  "Connected", "Not connected", "Reconnect required", "Connecting", "Error",
]);
const date = z.string().refine((value) => Number.isFinite(Date.parse(value)));

export const workspaceSchema = z.object({
  tenantId: tenant,
  name: z.string(),
  zone: z.string().refine((timeZone) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone });
      return true;
    } catch {
      return false;
    }
  }),
  notifications: z.boolean(),
  units: z.enum(["Kilometres", "Kilometres (2 decimals)"]),
  scenario: z.enum(["Normal", "Empty", "Loading", "Error", "Disconnected"]),
  connections: z.record(provider, connection),
  tracks: z.array(z.object({
    ...identity,
    title: z.string(),
    artist: z.string(),
    source: z.string(),
    date,
    rating: z.enum(["Like", "Dislike", "Not rated"]),
    history: z.array(z.string()),
    delivery: z.string(),
  })),
  sessions: z.array(z.object({
    ...identity,
    date,
    type: z.string(),
    km: z.number().positive(),
    seconds: z.number().positive(),
    effort: z.number(),
    source: z.string(),
    note: z.string(),
    activity: z.object({
      route: z.array(z.tuple([z.number(), z.number()])),
      metrics: z.record(z.string(), z.string()),
      plays: z.array(z.object({
        title: z.string(),
        artist: z.string(),
        start: z.number(),
        seconds: z.number(),
      })),
    }).optional(),
  })),
  runs: z.array(z.object({
    ...identity,
    provider,
    start: z.number().min(-8.64e15).max(8.64e15 - 6500),
    fail: z.boolean(),
    trigger: z.string(),
    parent: z.number().optional(),
  })),
}).refine((space) =>
  [space.tracks, space.sessions, space.runs].every((rows) =>
    rows.every((row) => row.tenantId === space.tenantId),
  ),
) satisfies z.ZodType<Space>;
