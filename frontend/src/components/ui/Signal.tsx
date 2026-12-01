import { Activity } from "lucide-react";
export function Signal() {
  const pts = Array.from({ length: 116 }, (_, i) => {
    const x = i * 4.2;
    const amp =
      12 +
      75 * Math.exp(-((i - 54) ** 2) / 420) +
      19 * Math.exp(-((i - 89) ** 2) / 110);
    const y =
      106 -
      amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.47) * Math.cos(i * 0.25)));
    return { x, y };
  });
  return (
    <section className="instrument">
      <header>
        <span>
          <Activity size={15} /> SIGNAL MONITOR
        </span>
        <span>FIG. 01</span>
      </header>
      <div className="scope">
        <div className="scopeTitle">
          Session waveform <small>AMPLITUDE / TIME</small>
        </div>
        <svg
          viewBox="0 0 500 210"
          role="img"
          aria-label="Illustrative synthetic amplitude waveform over 30 minutes"
        >
          <defs>
            <pattern
              id="grid"
              width="25"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M25 0H0V22"
                fill="none"
                stroke="#ffffff"
                opacity=".16"
                strokeWidth=".7"
              />
            </pattern>
          </defs>
          <rect width="500" height="210" fill="url(#grid)" />
          {pts.map(({ x, y }, i) => (
            <line
              key={i}
              x1={x + 6}
              x2={x + 6}
              y1={y}
              y2={212 - y}
              stroke="#c6f779"
              strokeWidth="2.1"
            />
          ))}
          <path d="M0 106H500" stroke="#e6ffab" strokeWidth="1" />
        </svg>
        <div className="axis">
          <span>00:00</span>
          <span>10:00</span>
          <span>20:00</span>
          <span>30:00</span>
        </div>
      </div>
      <footer>
        <span>
          <i /> SYNTHETIC SAMPLE
        </span>
        <span>30 MIN WINDOW</span>
      </footer>
    </section>
  );
}
