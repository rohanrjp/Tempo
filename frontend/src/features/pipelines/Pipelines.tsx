import { useState } from "react";
import { Table, Dialog } from "../../components/ui/Common";
import { status, launch } from "../../mocks/store";
import type { Space, Run, Provider } from "../../types";
export type Props = { s: Space; update: (fn: (s: Space) => void) => void };
export function Pipelines({ s, update }: Props) {
  const [detail, set] = useState<number | null>(null),
    [q, search] = useState(""),
    [filter, f] = useState("All"),
    [fail, toggle] = useState(false),
    [level, l] = useState("All"),
    [message, msg] = useState("");
  const run = s.runs.find((r) => r.id === detail);
  const stages = ["Extract", "Land", "Validate", "Transform", "Publish"];
  function logs(r: Run) {
    const elapsed = Date.now() - r.start;
    return stages
      .filter((_, i) => elapsed >= 1500 + i * 1000 && (!r.fail || i <= 2))
      .map((step, i) => ({
        step,
        level: r.fail && i === 2 ? "ERROR" : "INFO",
        time: new Date(r.start + 1500 + i * 1000).toISOString(),
      }));
  }
  return (
    <>
      <div className="tiles">
        {(["Spotify", "Strava"] as Provider[]).map((p) => {
          const last = s.runs.find((r) => r.provider === p);
          return (
            <article key={p}>
              <label>{p.toUpperCase()}</label>
              <h3>
                {p === "Spotify" ? "Playlist delivery" : "Session import"}
              </h3>
              <p>{last ? status(last) : "Awaiting first run"}</p>
              <button
                disabled={
                  (!!last && ["Queued", "Running"].includes(status(last))) ||
                  s.connections[p] !== "Connected"
                }
                onClick={() => update((x) => launch(x, p, fail))}
              >
                Run now
              </button>
            </article>
          );
        })}
      </div>
      <label>
        <input
          type="checkbox"
          checked={fail}
          onChange={(e) => toggle(e.target.checked)}
        />{" "}
        Simulate validation failure
      </label>
      <h2>Run history</h2>
      <div className="actions">
        <input
          aria-label="Search runs"
          placeholder="Search provider or run ID"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Run status"
          value={filter}
          onChange={(e) => f(e.target.value)}
        >
          {["All", "Succeeded", "Failed", "Queued", "Running"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <Table
        rows={s.runs.filter(
          (r) =>
            (r.provider + r.id).toLowerCase().includes(q.toLowerCase()) &&
            (filter === "All" || status(r) === filter),
        )}
        cols={[
          {
            accessorKey: "id",
            header: "Run",
            cell: (c) => (
              <button
                onClick={() => {
                  set(c.row.original.id);
                  msg("");
                }}
              >
                #{c.row.original.id} ↗
              </button>
            ),
          },
          { accessorKey: "provider", header: "Source" },
          { accessorKey: "trigger", header: "Trigger" },
          {
            accessorKey: "start",
            header: "Started",
            cell: (c) =>
              new Date(c.row.original.start).toLocaleString("en-AU", {
                timeZone: s.zone,
              }),
          },
          { accessorFn: (r) => status(r), header: "Status" },
        ]}
      />
      {run && (
        <Dialog title={"Run #" + run.id} close={() => set(null)}>
          <p>
            {run.provider} · {status(run)} ·{" "}
            {(Math.min(6500, Date.now() - run.start) / 1000).toFixed(1)} s
          </p>
          <p>
            Rows read / written / rejected ·{" "}
            {status(run) === "Succeeded"
              ? "12 / 12 / 0"
              : status(run) === "Failed"
                ? "12 / 0 / 1"
                : "Pending"}
          </p>
          {run.parent !== undefined && <p>Retry of #{run.parent}</p>}
          <h3>Step timeline</h3>
          {stages.map((a, i) => (
            <p key={a}>
              {a} · {logs(run)[i]?.level ?? "Pending"}
            </p>
          ))}
          <select aria-label="Log level" onChange={(e) => l(e.target.value)}>
            {["All", "INFO", "ERROR"].map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <pre>
            {logs(run)
              .filter((a) => level === "All" || a.level === level)
              .map((a) => JSON.stringify(a))
              .join("\n")}
          </pre>
          <button
            onClick={() =>
              navigator.clipboard.writeText(JSON.stringify(logs(run))).then(
                () => msg("Copied"),
                () => msg("Clipboard unavailable"),
              )
            }
          >
            Copy logs
          </button>
          {message}
          {status(run) === "Failed" && (
            <>
              <p>
                Validation rejected one malformed synthetic row before
                publication.
              </p>
              <button
                onClick={() =>
                  update((x) => launch(x, run.provider, fail, run.id))
                }
              >
                Retry run
              </button>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
