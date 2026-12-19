"use client";

import { useEffect, useState } from "react";
import { useDuskline } from "./DusklineProvider";

type PasswordInfo = {
  hasPassword: boolean;
  authMethod: "password" | "cursor";
  email: string | null;
  canCreatePassword: boolean;
  canChangePassword: boolean;
};

export function AccountPassword({
  busy,
  onBusy,
  onError,
  onToast,
}: {
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
}) {
  const { me, refresh } = useDuskline();
  const [info, setInfo] = useState<PasswordInfo | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/auth/password", { cache: "no-store" });
        const json = (await res.json()) as PasswordInfo & { error?: string };
        if (!res.ok) {
          if (!cancelled) onError(json.error || "Could not load password settings.");
          return;
        }
        if (!cancelled) {
          setInfo(json);
          setEmail(json.email || me?.email || "");
        }
      } catch {
        if (!cancelled) onError("Could not load password settings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [me?.email, onError]);

  const creating = Boolean(info?.canCreatePassword);
  const changing = Boolean(info?.hasPassword || info?.canChangePassword) && !creating;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    onError(null);
    if (newPassword.length < 8) {
      onError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      onError("New password and confirmation do not match.");
      return;
    }
    onBusy(true);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          currentPassword: changing ? currentPassword : undefined,
          newPassword,
          confirmPassword,
          email: creating ? email : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setInfo((prev) =>
        prev
          ? {
              ...prev,
              hasPassword: true,
              canCreatePassword: false,
              canChangePassword: true,
              email: json.email || prev.email,
              authMethod: "password",
            }
          : prev,
      );
      onToast(json.message || (creating ? "Password created." : "Password updated."));
      await refresh();
    } finally {
      onBusy(false);
    }
  }

  if (loading) {
    return <p className="empty quiet">Loading account…</p>;
  }

  if (!info) {
    return <p className="empty quiet">Sign in to manage your password.</p>;
  }

  return (
    <form className="account-password evening-form" onSubmit={(e) => void submit(e)}>
      <p className="quiet-status">
        {creating
          ? "You signed in with Cursor (no password yet). Create one to also sign in with email on any device."
          : "Change the password for your email sign-in. You’re already signed in, so this updates it immediately."}
      </p>
      {creating ? (
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={busy}
          />
        </label>
      ) : (
        <p className="account-password-email">
          Email · <strong>{info.email || me?.email || "—"}</strong>
        </p>
      )}
      {changing ? (
        <label className="field">
          <span>Current password</span>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            autoComplete="current-password"
            disabled={busy}
          />
        </label>
      ) : null}
      <label className="field">
        <span>{creating ? "New password" : "New password"}</span>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          disabled={busy}
        />
      </label>
      <label className="field">
        <span>Confirm new password</span>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          disabled={busy}
        />
      </label>
      <div className="cta-row">
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? "Saving…" : creating ? "Create password" : "Update password"}
        </button>
      </div>
    </form>
  );
}
