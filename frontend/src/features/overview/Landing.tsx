import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Activity,
  Workflow,
  FlaskConical,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Signal } from "../../components/ui/Signal";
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
        <a href="#method">Method</a>
        <div />
        <Link to="/sign-in">Sign in</Link>
        <Link className="btn dark" to="/sign-up">
          Get started <ArrowUpRight />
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
              Find your rhythm.
              <br />
              <em>
                Measure what
                <br />
                moves you.
              </em>
            </h1>
            <p>
              A private workspace for music discovery, running observations, and
              experiments built around you.
            </p>
            <div className="actions">
              <Link className="btn primary" to="/sign-in#demo">
                Explore demo <ArrowRight />
              </Link>
              <Link className="btn outline" to="/sign-up">
                Request access <ArrowUpRight />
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
                "Daily discovery",
                "Explore community finds and record your own ratings.",
              ],
              [
                Activity,
                "Running lab",
                "Log sessions, compare conditions, and examine your observations.",
              ],
              [
                Workflow,
                "Pipeline visibility",
                "Follow each run from extraction through validation and delivery.",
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
        <section id="method">
          <FlaskConical />
          <h2>Connect → Collect → Explore</h2>
          <p>
            Connect your sources independently. Collect observations in your
            personal workspace and explore the evidence behind each result.
          </p>
          <Link to="/sign-in" className="btn primary">
            Enter TEMPO <ArrowRight />
          </Link>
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
