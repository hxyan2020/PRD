"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDuskline } from "./DusklineProvider";

export function SignInForm() {
  const router = useRouter();
  const { refresh, setToast } = useDuskline();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { email, password, name: name.trim() || undefined },
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not sign in.");
        return;
      }
      setToast(json.message || (mode === "login" ? "Signed in." : "Account created."));
      await refresh();
      router.push("/");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section signin-section">
      <h3 className="page-title">{mode === "login" ? "Sign in" : "Create account"}</h3>
      <p className="section-lede">
        Use email and password to keep your Duskline journal private on Vercel or locally. Cursor
        sign-in still works when the app is opened through Cursor.
      </p>
      <form className="evening-form signin-form" onSubmit={(e) => void submit(e)}>
        {mode === "signup" && (
          <label className="field">
            <span>Display name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Optional"
              autoComplete="name"
            />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </label>
        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}
        <div className="cta-row">
          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? "Working…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
          <button
            type="button"
            className="btn-ghost"
            disabled={busy}
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
            }}
          >
            {mode === "login" ? "Need an account?" : "Have an account?"}
          </button>
          <Link className="btn-ghost" href="/">
            Home
          </Link>
        </div>
      </form>
    </section>
  );
}
