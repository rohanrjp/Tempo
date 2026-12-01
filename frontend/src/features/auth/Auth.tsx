import { Appearance } from "../../components/ui/Appearance";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Link, useLocation } from "react-router-dom";
import { Brand } from "../overview/Landing";
import { Signal } from "../../components/ui/Signal";
import { mock, service } from "../../services";
import type { Tenant } from "../../types";
export default function Auth({ enter }: { enter: (t: Tenant) => void }) {
  const { pathname, search } = useLocation(),
    signup = pathname === "/sign-up",
    invited = new URLSearchParams(search).has("invite");
  const [sent, set] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<{ email: string }>();
  return (
    <main className="auth">
      <aside>
        <div className="auth-brand">
          <Brand />
          <Appearance />
        </div>
        <h1>
          Find the
          <br />
          signal.
        </h1>
        <Signal />
      </aside>
      <section>
        <label className="eyebrow">PERSONAL WORKSPACE</label>
        <h2>
          {sent
            ? "Check your email"
            : signup
              ? "Invitation access"
              : pathname.includes("callback")
                ? "Continue to TEMPO"
                : "Welcome back"}
        </h2>
        {signup && !invited ? (
          <p>
            TEMPO is invite-only. Ask your workspace administrator for an
            invitation.
          </p>
        ) : sent ? (
          <p>
            {mock
              ? "Email link simulated. Continue with a demo workspace below."
              : "Check your inbox for your sign-in link."}
          </p>
        ) : (
          <form
            onSubmit={handleSubmit(async (v) => {
              if (!z.string().email().safeParse(v.email).success)
                return setError("email", {
                  message: "Enter a valid email address.",
                });
              try {
                await service.email(v.email);
                set(true);
              } catch {
                setError("email", { message: "Email service unavailable." });
              }
            })}
          >
            <label>
              Email address
              <input {...register("email")} placeholder="you@example.com" />
            </label>
            <strong role="alert">{errors.email?.message}</strong>
            <button className="primary">Send sign-in link</button>
          </form>
        )}
        {mock && (
          <section id="demo">
            <h3>Demo workspace</h3>
            <p>Choose a synthetic personal workspace.</p>
            {(["Rohan", "Maria"] as const).map((t) => (
              <button key={t} onClick={() => enter(t)}>
                {t} →
              </button>
            ))}
          </section>
        )}
        <Link to="/">Return to TEMPO</Link>
      </section>
    </main>
  );
}
