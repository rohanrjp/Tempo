import { Choice } from "../../components/ui/Choice";
import { useState } from "react";
import { Table, Dialog } from "../../components/ui/Common";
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
      <label>
        <input
          type="checkbox"
          checked={fail}
          onChange={(e) => toggle(e.target.checked)}
        />{" "}
        Simulate validation failure
      </label>
      <RunHistory s={s} open={setDetail} />
      {run && (
        <RunDetail key={run.id} run={run} update={update} saving={saving}
          fail={fail} close={() => setDetail(null)} />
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
            <h3>
              {p === "Spotify" ? "Playlist delivery" : "Session import"}
            </h3>
            <p>{last ? status(last, now) : "Awaiting first run"}</p>
            <button
              disabled={
                saving || (!!last && isRunActive(last, now)) ||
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
          { accessorFn: (r) => status(r, now), header: "Status" },
        ]}
      />
    </>
  );
}

function RunDetail({ run, update, saving, fail, close }: {
  run: Run;
  update: Props["update"];
  saving: boolean;
  fail: boolean;
  close: () => void;
}) {
  const [level, l] = useState("All");
  const [message, msg] = useState("");
  const now = useRunClock([run]);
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
          {a} · {logs[i]?.level ?? "Pending"}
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
      {message}
      {status(run, now) === "Failed" && (
        <>
          <p>
            Validation rejected one malformed synthetic row before
            publication.
          </p>
          <button
            disabled={saving}
            onClick={() =>
              update((x) => launch(x, run.provider, fail, run.id))
            }
          >
            Retry run
          </button>
        </>
      )}
    </Dialog>
  );
}
