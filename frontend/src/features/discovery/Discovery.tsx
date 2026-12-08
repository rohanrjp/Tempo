import { Choice } from "../../components/ui/Choice";
import { useState } from "react";
import type { Props } from "../pipelines/Pipelines";
import type { Rating } from "../../types";
import { Table, Dialog, Badge } from "../../components/ui/Common";
export function Discovery({ s, update }: Props) {
  const [q, set] = useState(""),
    [src, source] = useState("All sources"),
    [rate, rating] = useState("All ratings"),
    [day, date] = useState("All issues"),
    [id, detail] = useState(-1);
  const item = s.tracks.find((t) => t.id === id);
  return (
    <>
      <div className="actions filters">
        <label>
          Search tracks
          <input
            value={q}
            aria-label="Search discoveries"
            placeholder="Search artist or track"
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Source
          <Choice
            label="Source"
            value={src}
            options={["All sources", ...new Set(s.tracks.map((t) => t.source))]}
            onChange={source}
          />
        </label>
        <label>
          Rating
          <Choice
            label="Rating"
            value={rate}
            options={["All ratings", "Like", "Dislike", "Not rated"]}
            onChange={rating}
          />
        </label>
        <label>
          Issue
          <Choice
            label="Issue"
            value={day}
            options={["All issues", ...new Set(s.tracks.map((t) => t.date))]}
            onChange={date}
          />
        </label>
        <button
          disabled={
            !q &&
            src === "All sources" &&
            rate === "All ratings" &&
            day === "All issues"
          }
          onClick={() => {
            set("");
            source("All sources");
            rating("All ratings");
            date("All issues");
          }}
        >
          Clear filters
        </button>
      </div>
      <p className="muted">
        {[
          q && `Search: ${q}`,
          src !== "All sources" && src,
          rate !== "All ratings" && rate,
          day !== "All issues" && day,
        ]
          .filter(Boolean)
          .join(" · ") || "Showing all discoveries"}
      </p>
      <Table
        rows={s.tracks.filter(
          (t) =>
            (t.artist + t.title).toLowerCase().includes(q.toLowerCase()) &&
            (src === "All sources" || src === t.source) &&
            (rate === "All ratings" || rate === t.rating) &&
            (day === "All issues" || day === t.date),
        )}
        cols={[
          {
            accessorKey: "title",
            header: "Track",
            cell: (c) => (
              <button onClick={() => detail(c.row.original.id)}>
                {c.row.original.title}{" "}
                <span className="detail-hint">View details</span>
              </button>
            ),
          },
          ...["artist", "source", "date", "delivery", "rating"].map((k) => ({
            accessorKey: k,
            header: k,
            cell: (c: { getValue: () => unknown }) =>
              ["delivery", "rating"].includes(k) ? (
                <Badge>{String(c.getValue())}</Badge>
              ) : (
                String(c.getValue())
              ),
          })),
        ]}
      />
      {item && (
        <Dialog title={item.title} close={() => detail(-1)}>
          <p>
            {item.artist} · {item.source} · {item.date}
          </p>
          <p>Playlist delivery · {item.delivery}</p>
          <label>
            Your independent rating
            <select
              aria-label="Your independent rating"
              value={item.rating}
              onChange={(e) =>
                update((x) => {
                  const t = x.tracks.find((t) => t.id === id)!;
                  t.rating = e.target.value as Rating;
                  t.history.unshift(
                    new Date().toISOString() + " · " + t.rating,
                  );
                })
              }
            >
              {["Like", "Dislike", "Not rated"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <h3>Feedback history</h3>
          <ul className="history">
            {item.history.map((entry, i) => (
              <li key={i}>
                {Number.isFinite(Date.parse(entry.split(" · ")[0]))
                  ? new Date(entry.split(" · ")[0]).toLocaleString("en-AU", {
                      timeZone: s.zone,
                    }) +
                    " · " +
                    entry.split(" · ").slice(1).join(" · ")
                  : entry}
              </li>
            ))}
          </ul>
          {!item.history.length && <p>No edits recorded.</p>}
          <p role="status">Current rating: {item.rating}</p>
        </Dialog>
      )}
    </>
  );
}
