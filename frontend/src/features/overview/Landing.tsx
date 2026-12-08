import { useEffect, useState } from "react";
import * as Menu from "@radix-ui/react-dialog";
import { Menu as MenuIcon, X } from "lucide-react";
import { Appearance } from "../../components/ui/Appearance";
import { Link } from "react-router-dom";
import { ArrowRight, AudioLines, Activity, Workflow } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Signal } from "../../components/ui/Signal";
import { mock } from "../../services";

export function DemoDisclosure() {
  return (
    mock && (
      <p className="demo-disclosure">
        Interactive demo · synthetic data · no accounts connected
      </p>
    )
  );
}

export function Brand() {
  return (
    <Link to="/" className="brand">
      <b className="mark">≋</b>TEMPO
    </Link>
  );
}
export default function Landing() {
  const reduced = useReducedMotion();
  const [menu, setMenu] = useState(false);
  function platform() {
    setMenu(false);
    requestAnimationFrame(() =>
      document
        .getElementById("platform")
        ?.scrollIntoView({
          behavior: reduced ? "instant" : "smooth",
          block: "start",
        }),
    );
  }
  useEffect(() => {
    if (location.hash === "#platform")
      requestAnimationFrame(() =>
        document.getElementById("platform")?.scrollIntoView(),
      );
  }, []);
  return (
    <div className="public-page">
      <nav className="publicNav">
        <Brand />
        <a className="desktop-link" href="#platform" onClick={platform}>
          Platform
        </a>

        <div />
        <Appearance />
        <Link className="desktop-link" to="/sign-in">
          Sign in
        </Link>
        <Link className="btn primary" to="/sign-in#demo">
          Explore demo <ArrowRight />
        </Link>
        <Menu.Root open={menu} onOpenChange={setMenu}>
          <Menu.Trigger className="public-menu" aria-label="Open menu">
            <MenuIcon size={20} />
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Overlay className="drawer-shade" />
            <Menu.Content
              className="mobile-drawer"
              aria-describedby={undefined}
            >
              <Menu.Title className="drawer-title">
                Explore Tempo
                <Menu.Close aria-label="Close menu">
                  <X size={20} />
                </Menu.Close>
              </Menu.Title>
              <a href="#platform" onClick={platform}>
                Platform
              </a>
              <Link to="/sign-in">Sign in</Link>
              <Link to="/sign-up">Private beta</Link>
            </Menu.Content>
          </Menu.Portal>
        </Menu.Root>
      </nav>
      <main className="landing">
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="hero"
        >
          <div>
            <label className="eyebrow">
              <i /> PERSONAL RESEARCH PLATFORM
            </label>
            <h1>
              Every run has
              <br />
              <em>
                a soundtrack.
                <br />
              </em>
            </h1>
            <p>
              Trace your route, revisit the tracks you played, and find the
              songs that keep returning across your runs.
            </p>
            <DemoDisclosure />
            <div className="actions">
              <Link className="btn primary" to="/sign-in#demo">
                Explore demo <ArrowRight />
              </Link>
              <Link className="btn outline" to="/sign-up">
                {mock ? "Private beta" : "Request access"} <ArrowRight />
              </Link>
            </div>
          </div>
          <Signal />
        </motion.section>
        <section id="platform">
          <label className="eyebrow">PLATFORM / CAPABILITIES</label>
          <h2>Inside the workspace</h2>
          <div className="tiles">
            {[
              [
                AudioLines,
                "Session soundtracks",
                "Rank every track by plays or listening time within a single run.",
              ],
              [
                Activity,
                "Session journal",
                "Explore a schematic route, pace and effort from synthetic running sessions.",
              ],
              [
                Workflow,
                "Running music",
                "Compare your most-played songs across your personal session archive.",
              ],
            ].map(([Icon, title, copy], i) => {
              const I = Icon as typeof Activity;
              return (
                <Link key={i} to="/sign-in#demo">
                  <I className="tileIcon" />
                  <h3>{String(title)}</h3>
                  <p>{String(copy)}</p>
                  <ArrowRight className="corner" />
                </Link>
              );
            })}
          </div>
        </section>
      </main>
      <footer className="publicNav">
        <Brand />
        <div />
        Private music & running lab
      </footer>
    </div>
  );
}
