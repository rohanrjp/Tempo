import { RouteMap } from "../sessions/Soundtrack";
import { Choice } from "../../components/ui/Choice";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Plot, pace } from "../../components/ui/Common";
import { status } from "../../mocks/store";
import { useRunClock } from "../pipelines/useRunClock";
import type { Run } from "../../types";
import type { Props } from "../pipelines/Pipelines";
export function Overview({ s }: Props) {
  const [days, set] = useState(30);
  const rows = s.sessions
    .filter(
      (r) =>
        r.source === "Independent" &&
        Date.parse(r.date) > Date.now() - days * 86400000,
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest = s.sessions
    .filter(
      (r) =>
        r.activity?.route.length &&
        Date.parse(r.date) > Date.now() - days * 86400000,
    )
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  return (
    <>
      <div className="range-row">
        <h2>Hello, {s.name}.</h2>
        <Choice
          label="Date range"
          icon={<CalendarDays size={16} />}
          value={days === 7 ? "Last 7 days" : "Last 30 days"}
          options={["Last 7 days", "Last 30 days"]}
          onChange={(v) => set(v === "Last 7 days" ? 7 : 30)}
        />
      </div>
      {!rows.length && (
        <article>
          <h3>Set up your workspace</h3>
          <Link to="/app/connections">Connect a source →</Link> ·{" "}
          <Link to="/app/sessions">Log your first session →</Link>
        </article>
      )}
      <div className="tiles metrics">
        {[
          [
            "Independent distance",
            rows
              .reduce((n, r) => n + r.km, 0)
              .toFixed(s.units.includes("2") ? 2 : 1) + " km",
          ],
          ["Independent sessions", rows.length],
          [
            "Discovery likes",
            s.tracks.filter((t) => t.rating === "Like").length +
              " / " +
              s.tracks.length,
          ],
        ].map(([k, v]) => (
          <article key={k}>
            <label>{k}</label>
            <h2>{v}</h2>
          </article>
        ))}
      </div>
      <div className="overview-analysis">
        {latest && (
          <article className="latest-route">
            <label>Latest mapped activity</label>
            <h3>
              {latest.type} run <span>· {latest.km} km</span>
            </h3>
            <RouteMap points={latest.activity!.route} />
            <Link to={"/app/sessions?session=" + latest.id}>
              Explore session soundtrack ↗
            </Link>
          </article>
        )}
        <article>
          <h3>Independent pace trend</h3>
          <Plot
            values={rows.map((r) => Math.round(r.seconds / r.km))}
            unit="Pace (seconds/km)"
          />
          <p>
            {rows.length} observations. Pace varies across sessions and routes.
            This observational sample cannot establish a music effect.
          </p>
        </article>
      </div>
      <div className="tiles">
        <article>
          <h3>Source health</h3>
          {Object.entries(s.connections).map(([k, v]) => (
            <p key={k}>
              {k} · {v}
            </p>
          ))}
        </article>
        <LatestRuns runs={s.runs.slice(0, 3)} />
        <article>
          <h3>Recent sessions</h3>
          {s.sessions.slice(0, 3).map((r) => (
            <p key={r.id}>
              <Link to={"/app/sessions?session=" + r.id}>
                {r.type} · {r.km} km · {pace(r.seconds / r.km)}/km ↗
              </Link>
            </p>
          ))}
        </article>
      </div>
    </>
  );
}

function LatestRuns({ runs }: { runs: Run[] }) {
  const now = useRunClock(runs);
  return (
    <article>
      <h3>Latest runs</h3>
      {runs.map((run) => (
        <p key={run.id}>{run.provider} · {status(run, now)}</p>
      ))}
    </article>
  );
}
