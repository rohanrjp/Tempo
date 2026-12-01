import test from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  key,
  read,
  write,
  connect,
  launch,
  status,
} from "../src/mocks/store";
test("overlapping IDs persist independently", () => {
  const store = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    value: {
      getItem: (k: string) => store.get(k),
      setItem: (k: string, v: string) => store.set(k, v),
    },
  });
  const a = read("Maria"),
    b = read("Rohan");
  assert.equal(a.sessions[0].id, b.sessions[0].id);
  a.sessions[0].note = "Private edit";
  write(a);
  assert.notEqual(key("Maria"), key("Rohan"));
  assert.notEqual(read("Rohan").sessions[0].note, "Private edit");
  assert.equal(read("Maria").sessions[0].note, "Private edit");
});
test("provider approval, denial and disconnect", () => {
  const s = seed("Maria");
  for (const [action, state] of [
    ["start", "Connecting"],
    ["deny", "Error"],
    ["start", "Connecting"],
    ["approve", "Connected"],
    ["disconnect", "Not connected"],
  ] as const) {
    connect(s, "Strava", action);
    assert.equal(s.connections.Strava, state);
  }
});
test("pipeline timing, duplicate guard and retry lineage", () => {
  const s = seed("Rohan", 0);
  launch(s, "Spotify", true, undefined, 100);
  const r = s.runs[0],
    count = s.runs.length;
  launch(s, "Spotify", false, undefined, 101);
  assert.equal(s.runs.length, count);
  assert.deepEqual(
    [100, 1600, 6600].map((t) => status(r, t)),
    ["Queued", "Running", "Failed"],
  );
  launch(s, "Spotify", false, r.id, 7000);
  assert.equal(s.runs[0].parent, r.id);
  assert.equal(status(s.runs[0], 14000), "Succeeded");
});
