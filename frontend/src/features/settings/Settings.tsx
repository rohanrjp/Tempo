import { useState } from "react";
import { Dialog, download } from "../../components/ui/Common";
import { seed } from "../../mocks/store";
import type { Props } from "../pipelines/Pipelines";
export function Settings({ s, update, saving }: Props) {
  const [confirm, set] = useState(false);
  return (
    <article>
      <h3>Personal workspace</h3>
      <form
        key={JSON.stringify([s.name, s.zone, s.units, s.notifications])}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          update((x) => {
            x.name = String(f.get("name"));
            x.zone = String(f.get("zone"));
            x.notifications = f.has("notify");
            x.units = String(f.get("units"));
          });
        }}
      >
        <label>
          Workspace name
          <input required name="name" defaultValue={s.name} />
        </label>
        <label>
          Timezone
          <select name="zone" defaultValue={s.zone}>
            <option>Australia/Melbourne</option>
            <option>UTC</option>
          </select>
        </label>
        <label>
          Distance display
          <select name="units" defaultValue={s.units}>
            <option>Kilometres</option>
            <option>Kilometres (2 decimals)</option>
          </select>
        </label>
        <label>
          <input
            name="notify"
            type="checkbox"
            defaultChecked={s.notifications}
          />{" "}
          Run notifications
        </label>
        <button disabled={saving}>{saving ? "Saving…" : "Save preferences"}</button>
      </form>
      <p>Ingestion schedule · Daily at 00:00 UTC (simulated)</p>
      <label>
        Demo scenario
        <select
          value={s.scenario}
          onChange={(e) =>
            update((x) => {
              x.scenario = e.target.value;
              if (x.scenario === "Disconnected")
                x.connections = {
                  Spotify: "Not connected",
                  Strava: "Not connected",
                };
            })
          }
        >
          {["Normal", "Empty", "Loading", "Error", "Disconnected"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button
          onClick={() =>
            download(
              "tempo-" + s.tenantId + ".json",
              JSON.stringify(s, null, 2),
              "application/json",
            )
          }
        >
          Export workspace JSON
        </button>
        <button
          onClick={() =>
            download(
              "tempo-sessions.csv",
              [
                "id,date,distance_km,duration_s",
                ...s.sessions.map((r) =>
                  [r.id, r.date, r.km, r.seconds].join(","),
                ),
              ].join("\n"),
              "text/csv",
            )
          }
        >
          Export sessions CSV
        </button>
        <button onClick={() => set(true)}>Reset demo workspace</button>
      </div>
      {confirm && (
        <Dialog title="Reset this demo workspace?" close={() => set(false)}>
          <p>Replace your synthetic edits with the initial fixtures.</p>
          <button
            disabled={saving}
            onClick={async () => {
              if (await update((x) => Object.assign(x, seed(s.tenantId)))) set(false);
            }}
          >
            Confirm reset
          </button>
        </Dialog>
      )}
    </article>
  );
}
