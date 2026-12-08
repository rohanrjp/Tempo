import { Choice } from "../../components/ui/Choice";
import { useState } from "react";
import { Disc3 } from "lucide-react";
import type { Session } from "../../types";
import type { Props } from "../pipelines/Pipelines";
import { duration } from "../../components/ui/Common";
export function Ranking({ sessions }: { sessions: Session[] }) {
  const [sort, set] = useState("Plays");
  const songs = new Map<
    string,
    {
      title: string;
      artist: string;
      plays: number;
      seconds: number;
      runs: Set<number>;
    }
  >();
  for (const r of sessions)
    for (const p of r.activity?.plays ?? []) {
      const key = JSON.stringify([p.title, p.artist]);
      const song = songs.get(key) ?? {
        title: p.title,
        artist: p.artist,
        plays: 0,
        seconds: 0,
        runs: new Set<number>(),
      };
      song.plays++;
      song.seconds += p.seconds;
      song.runs.add(r.id);
      songs.set(key, song);
    }
  const ranked = [...songs.values()].sort((a, b) =>
    sort === "Plays"
      ? b.plays - a.plays ||
        b.seconds - a.seconds ||
        a.title.localeCompare(b.title)
      : b.seconds - a.seconds || a.title.localeCompare(b.title),
  );
  return (
    <section className="ranking">
      <header>
        <h3>Soundtrack ranking</h3>
        <Choice
          label="Rank songs by"
          value={sort}
          onChange={set}
          options={["Plays", "Listening time"]}
        />
      </header>
      <p className="muted">
        {sessions.length} {sessions.length === 1 ? "session" : "sessions"}{" "}
        included · Ranked by {sort.toLowerCase()}, not likes. Play-count ties
        use listening time, then title.
      </p>
      {!ranked.length && <p>No playback matched these sessions.</p>}
      {ranked.map((x, i) => (
        <div className="song" key={x.title + x.artist}>
          <b>{String(i + 1).padStart(2, "0")}</b>
          <Disc3 />
          <span>
            <strong>{x.title}</strong>
            <small>
              {x.artist} · {x.runs.size}{" "}
              {x.runs.size === 1 ? "session" : "sessions"}
            </small>
          </span>
          <span>
            {x.plays} {x.plays === 1 ? "play" : "plays"}
            <small>{duration(x.seconds)} listened</small>
          </span>
        </div>
      ))}
    </section>
  );
}
export function Music({ s }: Props) {
  return (
    <>
      <p>
        Tracks played during your recorded sessions, ranked across this
        workspace. All-time archive · durations are mm:ss or h:mm:ss.
      </p>
      <Ranking sessions={s.sessions} />
    </>
  );
}
export function RouteMap({ points }: { points: [number, number][] }) {
  if (!points.length) return <p>GPS route unavailable for this activity.</p>;
  const xs = points.map((p) => p[1]),
    ys = points.map((p) => p[0]);
  const scale = Math.min(
    420 / Math.max(0.00001, Math.max(...xs) - Math.min(...xs)),
    180 / Math.max(0.00001, Math.max(...ys) - Math.min(...ys)),
  );
  const coords = points.map(([y, x]) => [
    30 + (x - Math.min(...xs)) * scale,
    25 + (Math.max(...ys) - y) * scale,
  ]);
  return (
    <figure className="route">
      <figcaption>
        Synthetic route · {points.length} samples · static schematic
      </figcaption>
      <svg
        viewBox="0 0 480 235"
        role="img"
        aria-label="Activity route plotted from latitude and longitude"
      >
        <defs>
          <pattern
            id="streets"
            width="34"
            height="28"
            patternTransform="rotate(-13)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="34" height="28" fill="#dce8dc" />
            <rect width="30" height="24" rx="3" fill="#c3d4c3" />
          </pattern>
        </defs>
        <rect width="480" height="235" fill="url(#streets)" />
        <polyline
          className="routeLine"
          pathLength="1"
          points={coords.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="#2347ec"
          strokeWidth="5"
        />
        <circle
          cx={coords[0][0]}
          cy={coords[0][1]}
          r="6"
          fill="#fff"
          stroke="#17203b"
        />
        <text x="12" y="225" fill="#17203b" fontSize="11">
          {points[0].map((n) => n.toFixed(4)).join(" / ")} · schematic basemap
        </text>
      </svg>
    </figure>
  );
}
