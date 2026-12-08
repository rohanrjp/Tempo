import { Appearance } from "../../components/ui/Appearance";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Link, useLocation } from "react-router-dom";
import { Brand, DemoDisclosure } from "../overview/Landing";
import { Signal } from "../../components/ui/Signal";
import { mock, service } from "../../services";
import type { Tenant } from "../../types";
export default function Auth({ enter }: { enter: (t: Tenant) => void }) {
  const { pathname, search } = useLocation(),
    signup = pathname === "/sign-up",
    invited = new URLSearchParams(search).has("invite");
  const [sent, set] = useState(false);
  const submitting = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>();
  let heading = pathname.includes("callback")
    ? "Continue to TEMPO"
    : "Welcome back";
  if (signup) heading = mock ? "Private beta" : "Invitation access";
  if (sent) heading = mock ? "Sign-in link simulated" : "Check your email";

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
        <DemoDisclosure />
        <h2>{heading}</h2>
        {signup && mock ? (
          <p>
            Invitation only. Public access is not open yet; explore either demo
            profile below.
          </p>
        ) : signup && !invited ? (
          <p>
            TEMPO is invite-only. Ask your workspace administrator for an
            invitation.
          </p>
        ) : sent ? (
          <p>
            {mock
              ? "No email was sent. Continue with a demo workspace below."
              : "Check your inbox for your sign-in link."}
          </p>
        ) : (
          <form
            onSubmit={handleSubmit(async (v) => {
              if (!z.string().email().safeParse(v.email).success)
                return setError("email", {
                  message: "Enter a valid email address.",
                });
              if (submitting.current) return;
              submitting.current = true;
              try {
                await service.email(v.email);
                set(true);
              } catch {
                setError("email", { message: "Email service unavailable." });
              } finally {
                submitting.current = false;
              }
            })}
          >
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby="email-error"
                {...register("email")}
                placeholder="you@example.com"
              />
            </label>
            <strong id="email-error" role="alert">
              {errors.email?.message}
            </strong>
            <button className="primary" disabled={isSubmitting}>
              {isSubmitting
                ? "Submitting…"
                : mock
                  ? "Simulate sign-in link"
                  : "Send sign-in link"}
            </button>
          </form>
        )}
        {mock && (
          <section id="demo">
            <h3>Enter a demo workspace</h3>
            <p>Choose a synthetic personal workspace.</p>
            {(["Rohan", "Maria"] as const).map((t) => (
              <button key={t} onClick={() => enter(t)}>
                {t} · Demo profile
              </button>
            ))}
          </section>
        )}
        <Link to="/">Return to TEMPO</Link>
      </section>
    </main>
  );
}
