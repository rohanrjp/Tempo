import { useState } from "react";
import { Plot, Badge } from "../../components/ui/Common";
export function Statistics() {
  const [choice, set] = useState(0);
  const diffs = [-6, 2, -3, 1, -4, 4];
  return (
    <>
      <label>
        Experiment
        <select aria-label="Experiment" value={choice} onChange={(e) => set(Number(e.target.value))}>
          {[
            "Ready · Crossover pace",
            "Inconclusive · Hill repeats",
            "Draft · Route order",
            "Collecting · Cadence",
          ].map((n, i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <article>
        <label>SYNTHETIC N-OF-1 CROSSOVER</label>
        <Badge>
          {["Ready", "Inconclusive", "Draft", "Collecting"][choice]}
        </Badge>
        <h2>
          {choice
            ? "Insufficient evidence"
            : "Does pace differ between conditions?"}
        </h2>
        {choice ? (
          <p>
            {choice === 2
              ? "Draft protocol. No sessions assigned; no effect estimate is available."
              : choice === 3
                ? "Collection in progress. Complete matched pairs before estimating an effect."
                : "Too few complete pairs to estimate a condition difference."}
          </p>
        ) : (
          <>
            <p>
              Six matched pairs alternate quiet running (A) and a self-selected
              soundtrack (B). The estimand is the mean within-pair pace
              difference, B minus A.
            </p>
            <h3>6 matched pairs · −1.0 s/km</h3>
            <p>
              95% confidence interval: −5.1 to 3.1 s/km. Negative B minus A
              means faster with a soundtrack. The interval crosses zero; this
              does not establish a music effect.
            </p>
            <details>
              <summary>Condition assignments and paired observations</summary>
              <figure>
                <figcaption>
                  Condition assignments · synthetic pace (s/km)
                </figcaption>
                <table>
                  <thead>
                    <tr>
                      <th>Pair</th>
                      <th>A · quiet</th>
                      <th>B · soundtrack</th>
                    </tr>
                  </thead>
                  <tbody>
                    {diffs.map((d, i) => (
                      <tr key={i}>
                        <td>
                          {i + 1} · {i % 2 ? "B then A" : "A then B"}
                        </td>
                        <td>{320 + i * 2}</td>
                        <td>{320 + i * 2 + d}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </figure>
              <Plot values={diffs} unit="Paired difference (s/km)" />
            </details>
            <h3>−1.0 s/km · 95% CI [−5.1, 3.1]</h3>
            <svg
              viewBox="0 0 400 45"
              role="img"
              aria-label="Mean difference minus one second per kilometre, interval crosses zero"
            >
              <path d="M200 0v40" stroke="#999" strokeDasharray="3 3" />
              <path
                d="M98 12v15m0 -8h164m0 -7v15"
                fill="none"
                stroke="#2347ec"
                strokeWidth="3"
              />
              <circle cx="180" cy="19" r="5" fill="var(--ink)" />
              <text x="204" y="40" fill="var(--muted)" fontSize="10">
                0 · no difference
              </text>
            </svg>
            <details>
              <summary>Method and limitations</summary>
              <p>
                Paired t interval, 5 degrees of freedom. All 12 synthetic
                sessions assigned, 0 missing. The interval includes zero. Route,
                carryover and perceived effort limit interpretation.
              </p>
            </details>
          </>
        )}
      </article>
    </>
  );
}
