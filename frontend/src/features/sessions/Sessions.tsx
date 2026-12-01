import { useState } from "react";
import type { Props } from "../pipelines/Pipelines";
import type { Session } from "../../types";
import { Dialog, Table, Plot, pace } from "../../components/ui/Common";
export function Sessions({ s, update }: Props) {
  const [q, set] = useState(""),
    [item, edit] = useState<Session | null>(null),
    [form, show] = useState(false);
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
                ↗
              </button>
            ),
          },
          { accessorKey: "type", header: "Type" },
          { accessorKey: "km", header: "km" },
          {
            accessorKey: "seconds",
            header: "Duration",
            cell: (c) => pace(c.row.original.seconds),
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
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const row = {
                  ...item,
                  date: new Date(String(data.get("date"))).toISOString(),
                  type: String(data.get("type")),
                  km: Number(data.get("km")),
                  seconds: Number(data.get("seconds")),
                  effort: Number(data.get("effort")),
                  note: String(data.get("note")),
                };
                update((x) => {
                  x.sessions = [
                    row,
                    ...x.sessions.filter((r) => r.id !== row.id),
                  ];
                });
                edit(null);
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
              <button>Save session</button>
            </form>
          ) : (
            <>
              <p>
                {item.note} · {item.source}
              </p>
              <Plot
                values={[-5, 3, 0, 4, -2].map(
                  (d) => item.seconds / item.km + d,
                )}
                unit="Illustrative splits (s/km)"
              />
              <Plot
                values={[2, 7, 9, 5, 2]}
                unit="Illustrative elevation (m)"
              />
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
