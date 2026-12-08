import { Ranking, RouteMap } from "./Soundtrack";
import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import type { Props } from "../pipelines/Pipelines";
import type { Session } from "../../types";
import { Dialog, Table, pace, duration } from "../../components/ui/Common";
export function Sessions({ s, update, saving }: Props) {
  const [params, setParams] = useSearchParams();
  const [q, set] = useState("");
  const [draft, setDraft] = useState<Session | null>(null);
  const [form, show] = useState(false);
  const [error, setError] = useState("");
  const item =
    draft ??
    s.sessions.find((r) => String(r.id) === params.get("session")) ??
    null;
  function edit(row: Session | null) {
    setError("");
    if (row && !s.sessions.some((r) => r.id === row.id)) setDraft(row);
    else {
      setDraft(null);
      const next = new URLSearchParams(params);
      if (row) next.set("session", String(row.id));
      else next.delete("session");
      setParams(next, { replace: !row });
    }
  }
  return (
    <>
      <div className="actions">
        <input
          aria-label="Search sessions"
          placeholder="Search type, date or source"
          onChange={(e) => set(e.target.value)}
        />
        <button
          className="primary"
          onClick={() => {
            edit({
              tenantId: s.tenantId,
              id: Date.now(),
              date: new Date().toISOString(),
              type: "Easy",
              km: 5,
              seconds: 1650,
              effort: 4,
              note: "",
              source: "Independent",
            });
            show(true);
          }}
        >
          Add session
        </button>
      </div>
      <Table
        rows={s.sessions.filter((r) =>
          (r.type + r.date + r.source).toLowerCase().includes(q.toLowerCase()),
        )}
        cols={[
          {
            accessorKey: "date",
            header: "Date",
            cell: (c) => (
              <button
                onClick={() => {
                  edit(c.row.original);
                  show(false);
                }}
              >
                {new Date(c.row.original.date).toLocaleDateString("en-AU", {
                  timeZone: s.zone,
                })}{" "}
                <span className="detail-hint">View details</span>
              </button>
            ),
          },
          { accessorKey: "type", header: "Type" },
          {
            accessorKey: "km",
            header: "Distance",
            cell: (c) =>
              `${c.row.original.km.toFixed(s.units.includes("2") ? 2 : 1)} km`,
          },
          {
            accessorKey: "seconds",
            header: "Duration",
            cell: (c) => duration(c.row.original.seconds),
          },
          {
            accessorFn: (r) => r.seconds / r.km,
            header: "Pace /km",
            cell: (c) => pace(Number(c.getValue())),
          },
          { accessorKey: "effort", header: "Effort /10" },
          { accessorKey: "source", header: "Provenance" },
        ]}
      />
      {item && (
        <Dialog
          title={form ? "Independent session" : item.type + " session"}
          close={() => edit(null)}
        >
          {form ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (saving) return;
                const data = new FormData(e.currentTarget);
                if (!Number.isFinite(Date.parse(String(data.get("date"))))) {
                  setError("Choose a valid date.");
                  return;
                }
                const row = {
                  ...item,
                  date: new Date(String(data.get("date"))).toISOString(),
                  type: String(data.get("type")),
                  km: Number(data.get("km")),
                  seconds: Number(data.get("seconds")),
                  effort: Number(data.get("effort")),
                  note: String(data.get("note")),
                };
                const saved = await update((x) => {
                  x.sessions = [
                    row,
                    ...x.sessions.filter((r) => r.id !== row.id),
                  ];
                });
                if (saved) edit(null);
                else setError("Session could not be saved. Try again.");
              }}
            >
              {(
                ["date", "type", "km", "seconds", "effort", "note"] as const
              ).map((k, i) => (
                <label key={k}>
                  {
                    [
                      "Date (UTC)",
                      "Run type",
                      "Distance (km)",
                      "Duration (seconds)",
                      "Effort (1–10)",
                      "Observation",
                    ][i]
                  }
                  <input
                    name={k}
                    type={
                      ["date", "text", "number", "number", "number", "text"][i]
                    }
                    defaultValue={
                      k === "date" ? item.date.slice(0, 10) : item[k]
                    }
                    required={k !== "note"}
                    min={k === "km" ? 0.01 : 1}
                    step={k === "km" ? 0.01 : 1}
                    max={k === "effort" ? 10 : undefined}
                  />
                </label>
              ))}
              <p className="muted">
                Pace is calculated from duration divided by distance.
              </p>
              <p role="alert">{error}</p>
              <button type="button" onClick={() => edit(null)}>
                Cancel
              </button>
              <button className="primary" disabled={saving}>
                {saving ? "Saving…" : "Save session"}
              </button>
            </form>
          ) : (
            <>
              <p>
                {item.note} · {item.source}
              </p>

              <dl className="stats summary-stats">
                {Object.entries({
                  Distance:
                    item.km.toFixed(s.units.includes("2") ? 2 : 1) + " km",
                  Pace: pace(item.seconds / item.km) + "/km",
                  Duration: duration(item.seconds),
                }).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <RouteMap points={item.activity?.route ?? []} />
              <Ranking sessions={[item]} />
              <details>
                <summary>Secondary activity metrics</summary>
                <dl className="stats">
                  {Object.entries(item.activity?.metrics ?? {}).map(
                    ([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>
                          {k.includes("time") && v.endsWith(" s")
                            ? duration(parseFloat(v))
                            : v.endsWith(" m/s")
                              ? `${(parseFloat(v) * 3.6).toFixed(1)} km/h`
                              : v}
                        </dd>
                      </div>
                    ),
                  )}
                </dl>
              </details>
              {item.source === "Independent" && (
                <button onClick={() => show(true)}>Edit observation</button>
              )}
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
