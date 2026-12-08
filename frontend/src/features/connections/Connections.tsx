import { useState } from "react";
import { Dialog, Badge } from "../../components/ui/Common";
import { connect, status } from "../../mocks/store";
import { mock, authorize } from "../../services";
import type { Props } from "../pipelines/Pipelines";
import { useRunClock } from "../pipelines/useRunClock";
import type { Provider, Run } from "../../types";
export function Connections({ s, update, saving }: Props) {
  const [p, set] = useState<Provider | null>(null),
    [remove, del] = useState(false),
    [err, error] = useState(""),
    [authorizing, setAuthorizing] = useState(false);
  return (
    <>
      <p>
        Simulated provider connections. Provider permissions are separate from
        your TEMPO sign-in.
      </p>
      <div className="tiles">
        {(["Spotify", "Strava"] as Provider[]).map((v) => {
          return (
            <article key={v}>
              <label>DATA SOURCE</label>
              <h2>{v}</h2>
              <p>
                {v === "Spotify"
                  ? "Deliver rated discoveries to a playlist."
                  : "Import running sessions."}
              </p>
              <Badge>{s.connections[v]}</Badge>
              {s.connections[v] === "Reconnect required" && (
                <p>
                  Demo permission expired. Reconnect to simulate renewed access.
                </p>
              )}
              {s.connections[v] === "Error" && (
                <p>
                  Permission was not granted. Reconnect to try the demo
                  authorization again.
                </p>
              )}
              {s.connections[v] === "Connected" && (
                <p>
                  Demo account: {s.tenantId} · Scope:{" "}
                  {v === "Spotify" ? "Playlist write" : "Activity read"}
                  <br />
                  <LastSync
                    runs={s.runs.filter((run) => run.provider === v)}
                    zone={s.zone}
                  />
                </p>
              )}
              <button
                disabled={saving || authorizing}
                onClick={async () => {
                  const removing = s.connections[v] === "Connected";
                  if (!mock && !removing) {
                    setAuthorizing(true);
                    error("");
                    try {
                      location.assign((await authorize(v)).url);
                    } catch {
                      error("Authorization service unavailable.");
                      setAuthorizing(false);
                    }
                    return;
                  }
                  if (
                    removing ||
                    (await update((x) => connect(x, v, "start")))
                  ) {
                    del(removing);
                    set(v);
                  }
                }}
              >
                {s.connections[v] === "Connected"
                  ? "Disconnect"
                  : s.connections[v] === "Not connected"
                    ? "Connect"
                    : "Reconnect"}
              </button>
            </article>
          );
        })}
      </div>
      {err}
      {p && (
        <Dialog
          title={remove ? "Disconnect " + p : "Demo authorization · " + p}
          close={() => {
            if (!remove) update((x) => connect(x, p, "deny"));
            set(null);
          }}
        >
          <p>
            {remove
              ? "Remove the connection from this workspace?"
              : "Simulate granting this workspace provider permissions."}
          </p>
          <button
            disabled={saving}
            onClick={async () => {
              if (
                await update((x) =>
                  connect(x, p, remove ? "disconnect" : "approve"),
                )
              )
                set(null);
            }}
          >
            {remove ? "Confirm disconnect" : "Approve"}
          </button>
          <button
            onClick={() => {
              if (!remove) update((x) => connect(x, p, "deny"));
              set(null);
            }}
          >
            {remove ? "Cancel" : "Deny"}
          </button>
        </Dialog>
      )}
    </>
  );
}

function LastSync({ runs, zone }: { runs: Run[]; zone: string }) {
  const now = useRunClock(runs);
  const last = runs.find((run) => status(run, now) === "Succeeded");
  return (
    <span>
      Last successful simulated sync ·{" "}
      {last
        ? new Date(last.start + 6500).toLocaleString("en-AU", {
            timeZone: zone,
          })
        : "Pending"}
    </span>
  );
}
