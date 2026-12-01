import { useState } from "react";
import { Dialog } from "../../components/ui/Common";
import { connect, status } from "../../mocks/store";
import { mock, authorize } from "../../services";
import type { Props } from "../pipelines/Pipelines";
import type { Provider } from "../../types";
export function Connections({ s, update }: Props) {
  const [p, set] = useState<Provider | null>(null),
    [remove, del] = useState(false),
    [err, error] = useState("");
  return (
    <>
      <p>Provider permissions are separate from your TEMPO sign-in.</p>
      <div className="tiles">
        {(["Spotify", "Strava"] as Provider[]).map((v) => {
          const last = s.runs.find(
            (r) => r.provider === v && status(r) === "Succeeded",
          );
          return (
            <article key={v}>
              <label>DATA SOURCE</label>
              <h2>{v}</h2>
              <p>
                {v === "Spotify"
                  ? "Deliver rated discoveries to a playlist."
                  : "Import running sessions."}
              </p>
              <strong>{s.connections[v]}</strong>
              {s.connections[v] === "Connected" && (
                <p>
                  {s.name} ·{" "}
                  {v === "Spotify" ? "Playlist write" : "Activity read"}
                  <br />
                  Last sync ·{" "}
                  {last
                    ? new Date(last.start + 6500).toLocaleString("en-AU", {
                        timeZone: s.zone,
                      })
                    : "Pending"}
                </p>
              )}
              <button
                onClick={async () => {
                  const removing = s.connections[v] === "Connected";
                  if (!mock && !removing) {
                    try {
                      location.assign((await authorize(v)).url);
                    } catch {
                      error("Authorization service unavailable.");
                    }
                    return;
                  }
                  del(removing);
                  set(v);
                  if (!removing) update((x) => connect(x, v, "start"));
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
            onClick={() => {
              update((x) => connect(x, p, remove ? "disconnect" : "approve"));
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
