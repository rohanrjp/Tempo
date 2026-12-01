import { useState } from "react";
import type { Props } from "../pipelines/Pipelines";
import type { Rating } from "../../types";
import { Table, Dialog } from "../../components/ui/Common";
export function Discovery({ s, update }: Props) {
  const [q, set] = useState(""),
    [src, source] = useState("All sources"),
    [rate, rating] = useState("All ratings"),
    [day, date] = useState("All issues"),
    [id, detail] = useState(-1);
  const item = s.tracks.find((t) => t.id === id);
  return (
    <>
      <div className="actions">
        <input
          aria-label="Search discoveries"
          placeholder="Search artist or track"
          onChange={(e) => set(e.target.value)}
        />
        {[
          [["All sources", ...new Set(s.tracks.map((t) => t.source))], source],
          [["All ratings", "Like", "Dislike", "Not rated"], rating],
          [["All issues", ...new Set(s.tracks.map((t) => t.date))], date],
        ].map(([opts, fn], i) => (
          <select
            key={i}
            aria-label={["Source", "Rating", "Issue"][i]}
            onChange={(e) => (fn as typeof set)(e.target.value)}
          >
            {(opts as string[]).map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ))}
      </div>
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
                {c.row.original.title} ↗
              </button>
            ),
          },
          ...["artist", "source", "date", "delivery", "rating"].map((k) => ({
            accessorKey: k,
            header: k,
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
          {item.history.join("\n") || "No edits recorded."}
        </Dialog>
      )}
    </>
  );
}
