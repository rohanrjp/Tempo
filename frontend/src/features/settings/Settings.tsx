import { useState } from "react";
import { Dialog, download } from "../../components/ui/Common";
import { seed } from "../../mocks/store";
import type { Props } from "../pipelines/Pipelines";
export function Settings({ s, update, saving }: Props) {
  const [confirm, set] = useState(false);
  const [draft, setDraft] = useState({
    name: s.name,
    zone: s.zone,
    units: s.units,
    notifications: s.notifications,
  });
  const [message, status] = useState("");
  const dirty = Object.entries(draft).some(
    ([k, v]) => s[k as keyof typeof draft] !== v,
  );
  return (
    <div className="settings-grid">
      <article>
        <h2>Preferences</h2>
        <p>Personalize this demo workspace.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            status("");
            const ok = await update((x) =>
              Object.assign(x, { ...draft, name: draft.name.trim() }),
            );
            if (ok) setDraft({ ...draft, name: draft.name.trim() });
            status(
              ok
                ? "Preferences saved."
                : "Save failed. Your changes are still here; try again.",
            );
          }}
        >
          <label>
            Workspace name
            <input
              required
              maxLength={60}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          <label>
            Timezone
            <select
              aria-label="Timezone"
              value={draft.zone}
              onChange={(e) => setDraft({ ...draft, zone: e.target.value })}
            >
              <option>Australia/Melbourne</option>
              <option>UTC</option>
            </select>
          </label>
          <label>
            Distance display
            <select
              aria-label="Distance display"
              value={draft.units}
              onChange={(e) => setDraft({ ...draft, units: e.target.value })}
            >
              <option>Kilometres</option>
              <option>Kilometres (2 decimals)</option>
            </select>
          </label>
          <h3>Notifications</h3>
          <label className="check-label">
            <input
              type="checkbox"
              checked={draft.notifications}
              onChange={(e) =>
                setDraft({ ...draft, notifications: e.target.checked })
              }
            />{" "}
            Run notifications
          </label>
          <p className="muted">
            A saved demo preference only. No emails or push notifications are
            sent.
          </p>
          <button
            className="primary"
            disabled={saving || !dirty || !draft.name.trim()}
          >
            {saving ? "Saving…" : "Save preferences"}
          </button>
          <p role="status">
            {message || (dirty ? "Unsaved changes" : "All changes saved")}
          </p>
        </form>
      </article>
      <div>
        <article>
          <h2>Demo tools</h2>
          <p>
            Explore empty, loading and error states without connecting an
            account.
          </p>
          <label>
            Demo scenario
            <select
              aria-label="Demo scenario"
              value={s.scenario}
              disabled={saving}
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
              {["Normal", "Empty", "Loading", "Error", "Disconnected"].map(
                (v) => (
                  <option key={v}>{v}</option>
                ),
              )}
            </select>
          </label>
        </article>
        <article>
          <h2>Export</h2>
          <p>
            Download synthetic data and your local edits. These files contain no
            provider data.
          </p>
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
          </div>
        </article>
        <article>
          <h2>Reset</h2>
          <p>
            Restore {s.tenantId}’s demo data and preferences. The other demo
            profile is unaffected.
          </p>
          <button className="destructive" onClick={() => set(true)}>
            Reset demo workspace
          </button>
        </article>
      </div>
      {confirm && (
        <Dialog title="Reset this demo workspace?" close={() => set(false)}>
          <p>
            Replace {s.tenantId}’s local sessions, ratings, pipeline runs,
            connections and preferences with initial synthetic fixtures. Export
            first to keep your edits.
          </p>
          <div className="actions">
            <button onClick={() => set(false)}>Cancel</button>
            <button
              className="destructive"
              disabled={saving}
              onClick={async () => {
                const fresh = seed(s.tenantId);
                if (await update((x) => Object.assign(x, fresh))) {
                  setDraft({
                    name: fresh.name,
                    zone: fresh.zone,
                    units: fresh.units,
                    notifications: fresh.notifications,
                  });
                  status("Demo workspace reset.");
                  set(false);
                }
              }}
            >
              Confirm reset
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
