import { Choice } from "../../components/ui/Choice";
import { useState } from "react";
import { Table, Dialog, Badge } from "../../components/ui/Common";
import { status, launch } from "../../mocks/store";
import { isRunActive, useRunClock } from "./useRunClock";
import type { Space, Run, Provider } from "../../types";
export type Props = {
  s: Space;
  update: (fn: (s: Space) => void) => Promise<boolean>;
  saving: boolean;
};

export function Pipelines({ s, update, saving }: Props) {
  const [detail, setDetail] = useState<number | null>(null);
  const [fail, toggle] = useState(false);
  const run = s.runs.find((r) => r.id === detail);
  return (
    <>
      <RunControls s={s} update={update} saving={saving} fail={fail} />
      <details className="demo-tools">
        <summary>Demo tools</summary>
        <label>
          <input
            type="checkbox"
            checked={fail}
            onChange={(e) => toggle(e.target.checked)}
          />{" "}
          Simulate validation failure
        </label>
      </details>
      <RunHistory s={s} open={setDetail} />
      {run && (
        <RunDetail
          key={run.id}
          run={run}
          update={update}
          saving={saving}
          fail={fail}
          runs={s.runs}
          close={() => setDetail(null)}
        />
      )}
    </>
  );
}

function RunControls({ s, update, saving, fail }: Props & { fail: boolean }) {
  const now = useRunClock(s.runs);
  return (
    <div className="tiles">
      {(["Spotify", "Strava"] as Provider[]).map((p) => {
        const last = s.runs.find((r) => r.provider === p);
        return (
          <article key={p}>
            <label>{p.toUpperCase()}</label>
            <h3>{p === "Spotify" ? "Playlist delivery" : "Session import"}</h3>
            <p>
              <Badge>{last ? status(last, now) : "Awaiting first run"}</Badge>
            </p>
            <p className="muted">
              Last run:{" "}
              {last
                ? new Date(last.start).toLocaleString("en-AU", {
                    timeZone: s.zone,
                  })
                : "None"}
            </p>
            <p className="muted">
              Simulated daily schedule ·{" "}
              {new Intl.DateTimeFormat("en-AU", {
                timeZone: s.zone,
                hour: "2-digit",
                minute: "2-digit",
                timeZoneName: "short",
              }).format(
                new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z"),
              )}{" "}
              (00:00 UTC)
            </p>
            <button
              disabled={
                saving ||
                (!!last && isRunActive(last, now)) ||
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
  );
}

function RunHistory({ s, open }: { s: Space; open: (id: number) => void }) {
  const [q, search] = useState("");
  const [filter, f] = useState("All");
  const now = useRunClock(s.runs);
  return (
    <>
      <h2>Run history</h2>
      <div className="actions">
        <input
          aria-label="Search runs"
          placeholder="Search provider or run ID"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        <Choice
          label="Run status"
          value={filter}
          options={["All", "Succeeded", "Failed", "Queued", "Running"]}
          onChange={f}
        />
      </div>
      <Table
        rows={s.runs.filter(
          (r) =>
            (r.provider + r.id).toLowerCase().includes(q.toLowerCase()) &&
            (filter === "All" || status(r, now) === filter),
        )}
        cols={[
          {
            accessorKey: "id",
            header: "Run",
            cell: (c) => (
              <button onClick={() => open(c.row.original.id)}>
                #{c.row.original.id}{" "}
                <span className="detail-hint">View details</span>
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
          {
            accessorFn: (r) => status(r, now),
            header: "Status",
            cell: (c) => <Badge>{String(c.getValue())}</Badge>,
          },
        ]}
      />
    </>
  );
}

function RunDetail({
  run,
  update,
  saving,
  fail,
  runs,
  close,
}: {
  run: Run;
  update: Props["update"];
  saving: boolean;
  fail: boolean;
  runs: Run[];
  close: () => void;
}) {
  const [level, l] = useState("All");
  const [message, msg] = useState("");
  const now = useRunClock(runs);
  const activeRetry = runs.some(
    (r) => r.provider === run.provider && isRunActive(r, now),
  );
  const stages = ["Extract", "Land", "Validate", "Transform", "Publish"];
  const elapsed = now - run.start;
  const logs = stages
    .filter((_, i) => elapsed >= 1500 + i * 1000 && (!run.fail || i <= 2))
    .map((step, i) => ({
      step,
      level: run.fail && i === 2 ? "ERROR" : "INFO",
      time: new Date(run.start + 1500 + i * 1000).toISOString(),
    }));
  return (
    <Dialog title={"Run #" + run.id} close={close}>
      <p>
        {run.provider} · {status(run, now)} ·{" "}
        {(Math.min(6500, now - run.start) / 1000).toFixed(1)} s
      </p>
      <p>
        Rows read / written / rejected ·{" "}
        {status(run, now) === "Succeeded"
          ? "12 / 12 / 0"
          : status(run, now) === "Failed"
            ? "12 / 0 / 1"
            : "Pending"}
      </p>
      {run.parent !== undefined && <p>Retry of #{run.parent}</p>}
      <h3>Step timeline</h3>
      {stages.map((a, i) => (
        <p key={a}>
          {a} ·{" "}
          <Badge>
            {logs[i]?.level === "ERROR"
              ? "Failed"
              : logs[i]
                ? "Succeeded"
                : run.fail && i > 2 && elapsed >= 3500
                  ? "Blocked"
                  : "Queued"}
          </Badge>
        </p>
      ))}
      <select aria-label="Log level" onChange={(e) => l(e.target.value)}>
        {["All", "INFO", "ERROR"].map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
      <pre>
        {logs
          .filter((a) => level === "All" || a.level === level)
          .map((a) => JSON.stringify(a))
          .join("\n")}
      </pre>
      <button
        onClick={() =>
          navigator.clipboard.writeText(JSON.stringify(logs)).then(
            () => msg("Copied"),
            () => msg("Clipboard unavailable"),
          )
        }
      >
        Copy logs
      </button>
      <span role="status">{message}</span>
      {status(run, now) === "Failed" && (
        <>
          <p>
            Validation rejected one malformed synthetic row before publication.
            A retry creates a new run linked to this one. Turn off failure
            simulation in Demo tools for a successful retry.
          </p>
          <button
            disabled={saving || activeRetry}
            onClick={() => update((x) => launch(x, run.provider, fail, run.id))}
          >
            Retry run
          </button>
        </>
      )}
    </Dialog>
  );
}
