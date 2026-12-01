import type { ActivityDetail, Session } from "../types";
const titles = [
  "Glass Meridian",
  "Under Current",
  "Coastal Signal",
  "Quiet Motion",
  "Night Ferry",
  "Slow Relay",
  "Parallel Lines",
];
const artists = [
  "Field Atlas",
  "Mira Vale",
  "Pacific Unit",
  "Arc Studio",
  "Iris Lane",
  "Soft Relay",
  "Coast Radio",
];
export function activity(r: Session): ActivityDetail {
  const n = r.id + (r.tenantId === "Maria" ? 4 : 0),
    imported = r.source === "Strava";
  const route: ActivityDetail["route"] = imported
    ? Array.from({ length: 81 }, (_, i) => {
        const a = (i * Math.PI) / 40;
        return [
          -37.827 + 0.004 * Math.sin(a) + 0.001 * Math.sin(3 * a + n),
          144.985 + 0.009 * Math.cos(a) + 0.002 * Math.sin(2 * a + n),
        ];
      })
    : [];
  const plays = [];
  let start = 0;
  for (let i = 0; start < r.seconds; i++) {
    const k = (n + (i % 4 === 0 ? 0 : i * 3)) % titles.length,
      seconds = Math.min(170 + k * 8, r.seconds - start);
    plays.push({ title: titles[k], artist: artists[k], start, seconds });
    start += seconds;
  }
  return {
    route,
    plays,
    metrics: imported
      ? {
          "Moving time": r.seconds + " s",
          "Elapsed time": r.seconds + 42 + " s",
          "Elevation gain": 35 + n * 2 + " m",
          "Average speed": ((r.km * 1000) / r.seconds).toFixed(2) + " m/s",
          "Max speed": "4.7 m/s",
          "Average HR": 144 + n + " bpm",
          "Max HR": 162 + n + " bpm",
          Cadence: 83 + (n % 5) + " strides/min",
          Calories: Math.round(r.km * 66) + " kcal",
          Sport: "Run",
        }
      : {},
  };
}
