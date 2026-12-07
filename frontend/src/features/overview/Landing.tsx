import { Appearance } from "../../components/ui/Appearance";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Activity,
  Workflow,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Signal } from "../../components/ui/Signal";
import { mock } from "../../services";

export function DemoDisclosure() {
  return mock && <p className="demo-disclosure">Interactive demo · synthetic data · no accounts connected</p>;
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
  return (
    <>
      <nav className="publicNav">
        <Brand />
        <a href="#platform">Platform</a>

        <div />
        <Appearance />
        <Link to="/sign-in">Sign in</Link>
        <Link className="btn dark" to="/sign-up">
          {mock ? "Access coming soon" : "Get started"} <ArrowUpRight />
        </Link>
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
                {mock ? "Request access · Coming soon" : "Request access"} <ArrowUpRight />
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
                "Route replay",
                "Read the GPS trace alongside pace, heart rate and elevation gain.",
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
                  <ArrowUpRight className="corner" />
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
    </>
  );
}
