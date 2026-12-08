import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import type { Props } from "../pipelines/Pipelines";
export function Profile({ s, update, saving }: Props) {
  const [name, setName] = useState(s.name);
  return (
    <div className="profile-grid">
      <article className="identity">
        <div className="monogram">{s.name.slice(0, 1).toUpperCase()}</div>
        <h2>{s.tenantId}</h2>
        <p>Demo profile · all-time totals</p>
        <p>
          <MapPin size={16} /> {s.zone.replace("_", " ")}
        </p>
        <dl className="profile-numbers">
          <div>
            <dt>Sessions</dt>
            <dd>{s.sessions.length}</dd>
          </div>
          <div>
            <dt>Distance</dt>
            <dd>
              {s.sessions
                .reduce((n, r) => n + r.km, 0)
                .toFixed(s.units.includes("2") ? 2 : 1)}{" "}
              km
            </dd>
          </div>
        </dl>
      </article>
      <div>
        <article>
          <h3>Workspace identity</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = name.trim();
              if (trimmed)
                update((x) => {
                  x.name = trimmed;
                });
            }}
          >
            <label>
              Workspace name
              <input
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <button
              className="primary"
              disabled={saving || !name.trim() || name.trim() === s.name}
            >
              {saving ? "Saving…" : "Save name"}
            </button>
          </form>
        </article>
        <article>
          <h3>Connected accounts</h3>
          {Object.entries(s.connections).map(([p, status]) => (
            <p className="profile-row" key={p}>
              <strong>{p}</strong>
              <span>{status}</span>
            </p>
          ))}
          <Link to="/app/connections">
            Manage connections <ArrowRight size={14} />
          </Link>
        </article>
      </div>
    </div>
  );
}
