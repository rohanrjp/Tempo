export type Tenant = "Rohan" | "Maria";
export type Rating = "Like" | "Dislike" | "Not rated";
export type Provider = "Spotify" | "Strava";
export interface Track {
  tenantId: Tenant;
  id: number;
  title: string;
  artist: string;
  source: string;
  date: string;
  rating: Rating;
  history: string[];
  delivery: string;
}
export interface Session {
  activity?: ActivityDetail;
  tenantId: Tenant;
  id: number;
  date: string;
  type: string;
  km: number;
  seconds: number;
  effort: number;
  source: string;
  note: string;
}
export interface Run {
  tenantId: Tenant;
  id: number;
  provider: Provider;
  start: number;
  fail: boolean;
  trigger: string;
  parent?: number;
}
export interface Space {
  tenantId: Tenant;
  name: string;
  zone: string;
  notifications: boolean;
  units: string;
  scenario: string;
  tracks: Track[];
  sessions: Session[];
  runs: Run[];
  connections: Record<Provider, string>;
}
export interface Playback {
  title: string;
  artist: string;
  start: number;
  seconds: number;
}
export interface ActivityDetail {
  route: [number, number][];
  metrics: Record<string, string>;
  plays: Playback[];
}
