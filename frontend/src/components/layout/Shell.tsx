import * as Drawer from "@radix-ui/react-dialog";
import { UserRound, X } from "lucide-react";
import { Profile } from "../../features/profile/Profile";
import { Music } from "../../features/sessions/Soundtrack";
import { Appearance } from "../ui/Appearance";
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Plug,
  AudioLines,
  Activity,
  FlaskConical,
  Workflow,
  Settings as Gear,
  PanelLeft,
  Search,
  LogOut,
} from "lucide-react";
import { Brand } from "../../features/overview/Landing";
import { Overview } from "../../features/overview/Overview";
import { Connections } from "../../features/connections/Connections";
import { Pipelines } from "../../features/pipelines/Pipelines";
import { Statistics } from "../../features/experiments/Statistics";
import { Sessions } from "../../features/sessions/Sessions";
import { Discovery } from "../../features/discovery/Discovery";
import { Settings } from "../../features/settings/Settings";
import { Dialog } from "../ui/Common";
import type { Tenant, Space } from "../../types";
import { DemoStorageError, seed } from "../../mocks/store";
import { mock, service } from "../../services";
const pages = [
  ["overview", "Overview", LayoutDashboard, Overview],
  ["connections", "Connections", Plug, Connections],
  ["discovery", "Discovery", AudioLines, Discovery],
  ["sessions", "Sessions", Activity, Sessions],
  ["music", "Running music", AudioLines, Music],
  ["statistics", "Statistics Lab", FlaskConical, Statistics],
  ["pipelines", "Pipelines", Workflow, Pipelines],
  ["profile", "Profile", UserRound, Profile],
  ["settings", "Settings", Gear, Settings],
] as const;
export function Shell({ tenant, exit }: { tenant: Tenant; exit: () => void }) {
  const location = useLocation(),
    path = location.pathname.split("/")[2],
    page = pages.find((p) => p[0] === path);
  const [nav, toggle] = useState(false),
    [palette, open] = useState(false),
    [term, search] = useState(""),
    [drawer, setDrawer] = useState(false),
    [notice, msg] = useState("");
  const [selected, select] = useState(0);
  const matches = pages.filter((p) =>
    p[1].toLowerCase().includes(term.toLowerCase()),
  );
  const [saving, setSaving] = useState(false);
  const savePending = useRef(false);
  const client = useQueryClient(),
    key = ["workspace", tenant],
    query = useQuery({
      queryKey: key,
      queryFn: () => service.load(tenant),
      retry: false,
    });
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open((v) => !v);
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("keydown", shortcut);
    };
  }, []);
  const s = query.data;
  async function save(copy: Space) {
    if (savePending.current) return false;
    savePending.current = true;
    setSaving(true);
    try {
      await service.save(copy);
      client.setQueryData(key, copy);
      msg("Workspace updated");
      return true;
    } catch {
      msg("Save failed. Check browser storage and try again.");
      return false;
    } finally {
      savePending.current = false;
      setSaving(false);
    }
  }
  async function update(fn: (x: Space) => void) {
    if (!s || savePending.current) return false;
    const copy = structuredClone(client.getQueryData<Space>(key) ?? s);
    fn(copy);
    return save(copy);
  }
  const Page = page?.[3],
    empty = s?.scenario === "Empty";
  const links = (
    <nav aria-label="Workspace">
      {pages.map(([slug, name, Icon]) => (
        <NavLink
          key={slug}
          aria-label={name}
          title={name}
          to={"/app/" + slug}
          onClick={() => setDrawer(false)}
        >
          <Icon size={18} />
          <span>{name}</span>
        </NavLink>
      ))}
    </nav>
  );
  return (
    <div className={"shell " + (nav ? "toggled" : "")}>
      <aside className="rail">
        <Brand />
        {links}
        <button className="rail-exit" onClick={exit} title="Sign out">
          <LogOut size={18} />
          <span>Sign out</span>
        </button>
      </aside>
      <section className="work">
        <header>
          <button
            className="rail-toggle"
            aria-expanded={!nav}
            title="Toggle navigation"
            onClick={() => toggle(!nav)}
          >
            <PanelLeft />
          </button>
          <Drawer.Root open={drawer} onOpenChange={setDrawer}>
            <Drawer.Trigger
              className="mobile-toggle"
              aria-label="Open navigation"
            >
              <PanelLeft />
            </Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Overlay className="drawer-shade" />
              <Drawer.Content
                className="mobile-drawer"
                aria-describedby={undefined}
              >
                <Drawer.Title className="drawer-title">
                  TEMPO{" "}
                  <Drawer.Close aria-label="Close navigation">
                    <X size={18} />
                  </Drawer.Close>
                </Drawer.Title>
                {links}
                <button className="rail-exit" onClick={exit}>
                  <LogOut size={18} />
                  Sign out
                </button>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
          <span>
            {s?.name ?? tenant} / {page?.[1]}
          </span>
          <div />
          <Appearance />
          <button
            title="Command palette"
            onClick={() => {
              search("");
              select(0);
              open(true);
            }}
          >
            <Search />
          </button>
          <Link className="avatar" to="/app/profile" aria-label="Open profile">
            {(s?.name ?? tenant).slice(0, 1).toUpperCase()}
          </Link>
        </header>
        <main>
          <label className="eyebrow">
            <i />
            {mock ? "SYNTHETIC DEMO DATA" : "API WORKSPACE"}
          </label>
          <h1>{page?.[1] ?? "Page not found"}</h1>
          <small>Local demo workspace · no live sync</small>
          {query.isError ? (
            <article>
              <p role="alert">
                {query.error instanceof DemoStorageError
                  ? query.error.message
                  : "Workspace unavailable."}
              </p>
              <div className="actions">
                <button
                  disabled={saving || query.isFetching}
                  onClick={() => query.refetch()}
                >
                  Retry
                </button>
                {mock && (
                  <button
                    disabled={saving || query.isFetching}
                    onClick={() => save(seed(tenant))}
                  >
                    Reset demo workspace
                  </button>
                )}
              </div>
            </article>
          ) : !s ? (
            <p role="status">Loading workspace…</p>
          ) : !Page ? (
            <Link to="/app/overview">Return to overview</Link>
          ) : path !== "settings" &&
            ["Loading", "Error"].includes(s.scenario) ? (
            <article>
              {s.scenario === "Error"
                ? "Simulated service error"
                : "Simulated loading…"}{" "}
              <button
                onClick={() =>
                  update((x) => {
                    x.scenario = "Normal";
                  })
                }
              >
                Restore workspace
              </button>
            </article>
          ) : (
            <Page
              s={
                empty && path !== "settings"
                  ? { ...s, sessions: [], tracks: [], runs: [] }
                  : s
              }
              update={update}
              saving={saving}
            />
          )}
          <p role="status">{notice}</p>
        </main>
      </section>
      {palette && (
        <Dialog title="Command palette" close={() => open(false)}>
          <input
            data-autofocus
            value={term}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                select(
                  (v) =>
                    (v + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
                    Math.max(1, matches.length),
                );
              }
              if (e.key === "Enter") {
                e.preventDefault();
                document
                  .querySelector<HTMLAnchorElement>(".command.selected")
                  ?.click();
              }
            }}
            aria-label="Find page"
            placeholder="Find a page…"
            onChange={(e) => {
              search(e.target.value);
              select(0);
            }}
          />
          {!matches.length && (
            <p>No pages found. Try “sessions” or “settings”.</p>
          )}
          {matches.map(([slug, name], i) => (
            <Link
              className={"command " + (i === selected ? "selected" : "")}
              key={slug}
              to={"/app/" + slug}
              onClick={() => {
                open(false);
                search("");
              }}
            >
              {name}
            </Link>
          ))}
        </Dialog>
      )}
    </div>
  );
}
