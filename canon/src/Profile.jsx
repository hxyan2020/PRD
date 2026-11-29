import { useEffect, useState } from "react";
import {
  changePassword,
  createAccount,
  credentialsFromForm,
  getCurrentUser,
  login,
  logout,
  resetPassword,
  syncSessionToRemote,
  updateProfileName,
} from "./auth.js";
import { useI18n } from "./I18n.jsx";

const ERROR_KEYS = {
  invalid_email: "authErrorInvalidEmail",
  short_password: "authErrorShortPassword",
  email_taken: "authErrorEmailTaken",
  no_account: "authErrorNoAccount",
  bad_password: "authErrorBadPassword",
  not_signed_in: "authErrorNotSignedIn",
  unavailable: "authErrorUnavailable",
};

function emptyForm() {
  return {
    name: "",
    email: "",
    password: "",
    confirm: "",
    currentPassword: "",
    newPassword: "",
  };
}

export default function Profile({ onSignedIn, onSignedOut }) {
  const { t } = useI18n();
  const [user, setUser] = useState(() => getCurrentUser());
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState(() => {
    const current = getCurrentUser();
    return { ...emptyForm(), name: current?.name || "", email: current?.email || "" };
  });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [nameEditing, setNameEditing] = useState(() => !String(getCurrentUser()?.name || "").trim());

  useEffect(() => {
    if (!getCurrentUser()) return undefined;
    let cancelled = false;
    void syncSessionToRemote().then((result) => {
      if (!cancelled && result?.user) setUser(result.user);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function field(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function flash(key) {
    setError("");
    setStatus(key);
  }

  function fail(code) {
    setStatus("");
    setError(ERROR_KEYS[code] || "authErrorBadPassword");
  }

  async function apply(result, successKey) {
    if (!result.ok) {
      fail(result.error);
      return;
    }
    setUser(result.user);
    onSignedIn?.(result.user);
    setForm((prev) => ({
      ...emptyForm(),
      email: result.user?.email || prev.email,
      name: result.user?.name || "",
    }));
    setNameEditing(!String(result.user?.name || "").trim());
    if (successKey) flash(successKey);
    else {
      setError("");
      setStatus("");
    }
  }

  async function submit(event, run) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await run(credentialsFromForm(event.currentTarget, form));
    } catch {
      fail("unavailable");
    } finally {
      setBusy(false);
    }
  }

  async function onCreate(event) {
    await submit(event, async (fields) => {
      if (fields.password !== fields.confirm) {
        setStatus("");
        setError("authErrorMismatch");
        return;
      }
      await apply(await createAccount({ email: fields.email, password: fields.password, name: fields.name }), "profileCreated");
    });
  }

  async function onSignIn(event) {
    await submit(event, async (fields) => {
      await apply(await login({ email: fields.email, password: fields.password }), "");
    });
  }

  async function onReset(event) {
    await submit(event, async (fields) => {
      if (fields.newPassword !== fields.confirm) {
        setStatus("");
        setError("authErrorMismatch");
        return;
      }
      await apply(await resetPassword({ email: fields.email, newPassword: fields.newPassword }), "profilePasswordReset");
    });
  }

  async function onChangePassword(event) {
    await submit(event, async (fields) => {
      if (fields.newPassword !== fields.confirm) {
        setStatus("");
        setError("authErrorMismatch");
        return;
      }
      const result = await changePassword({
        currentPassword: fields.currentPassword,
        newPassword: fields.newPassword,
      });
      await apply(result, "profilePasswordChanged");
      if (result.ok) setChangePasswordOpen(false);
    });
  }

  function closeChangePassword() {
    setChangePasswordOpen(false);
    setForm((prev) => ({
      ...prev,
      currentPassword: "",
      newPassword: "",
      confirm: "",
      password: "",
    }));
  }

  async function onSaveName(event) {
    await submit(event, async (fields) => {
      const result = await updateProfileName(fields.name);
      if (!result.ok) {
        fail(result.error);
        return;
      }
      setUser(result.user);
      setForm((prev) => ({ ...prev, name: result.user?.name || fields.name }));
      setNameEditing(false);
      flash("profileNameSaved");
    });
  }

  function startEditName() {
    setForm((prev) => ({ ...prev, name: user?.name || prev.name || "" }));
    setNameEditing(true);
  }

  function cancelEditName() {
    setForm((prev) => ({ ...prev, name: user?.name || "" }));
    setNameEditing(false);
    setError("");
    setStatus("");
  }

  function requestSignOut() {
    setError("");
    setStatus("");
    setSignOutConfirmOpen(true);
  }

  function cancelSignOut() {
    setSignOutConfirmOpen(false);
  }

  function confirmSignOut() {
    const email = user?.email || "";
    logout();
    onSignedOut?.(email);
    setUser(null);
    setForm(emptyForm());
    setMode("signin");
    setChangePasswordOpen(false);
    setSignOutConfirmOpen(false);
    setNameEditing(true);
    flash("profileSignedOut");
  }

  const savedName = String(user?.name || "").trim();
  const hasSavedName = Boolean(savedName);
  const showNameEditor = !hasSavedName || nameEditing;
  const displayName = savedName || user?.email || "";
  const working = busy ? t("profileWorking") : "";

  return (
    <section className="daily daily-prefs profile" aria-label={t("profileTitle")}>
      <div className="daily-copy">
        <p className="eyebrow">{t("profileEyebrow")}</p>
        <h2>{t("profileTitle")}</h2>
        <p>{user ? t("profileSignedInAs", { name: displayName }) : t("profileIntro")}</p>
        <p className="profile-note">{t("profileLocalNote")}</p>
        {error ? (
          <p className="profile-banner is-error" role="alert">
            {t(error)}
          </p>
        ) : null}
        {status ? (
          <p className="profile-banner is-ok" role="status">
            {t(status)}
          </p>
        ) : null}

        {user ? (
          <>
            <form className="daily-form profile-form" onSubmit={onSaveName} aria-busy={busy}>
              {showNameEditor ? (
                <label>
                  {t("profileName")}
                  <input
                    type="text"
                    name="name"
                    autoComplete="nickname"
                    value={form.name}
                    onChange={(event) => field("name", event.target.value)}
                    autoFocus={hasSavedName && nameEditing}
                  />
                </label>
              ) : (
                <div className="profile-name-view">
                  <span className="profile-name-label">{t("profileName")}</span>
                  <div className="profile-name-row">
                    <p className="profile-name-value">{savedName}</p>
                    <button
                      type="button"
                      className="profile-name-edit"
                      onClick={startEditName}
                      disabled={busy}
                      aria-label={t("profileEditName")}
                      title={t("profileEditName")}
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                        <path
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M14.1 4.9 19.1 9.9 8.5 20.5 3.5 21.5 4.5 16.5 15.1 5.9z M12.7 6.3 17.7 11.3"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
              <label>
                {t("profileEmail")}
                <input type="email" value={user.email} readOnly />
              </label>
              <div className="daily-actions">
                {showNameEditor ? (
                  <>
                    <button type="submit" disabled={busy}>
                      {busy ? working : t("profileSaveName")}
                    </button>
                    {hasSavedName ? (
                      <button type="button" className="ghost" onClick={cancelEditName} disabled={busy}>
                        {t("close")}
                      </button>
                    ) : null}
                  </>
                ) : null}
                {signOutConfirmOpen ? (
                  <div className="profile-signout-confirm" role="group" aria-label={t("profileSignOutConfirm")}>
                    <p className="profile-hint">{t("profileSignOutConfirm")}</p>
                    <div className="daily-actions">
                      <button type="button" onClick={confirmSignOut} disabled={busy}>
                        {t("profileSignOutConfirmYes")}
                      </button>
                      <button type="button" className="ghost" onClick={cancelSignOut} disabled={busy}>
                        {t("profileSignOutConfirmNo")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="ghost" onClick={requestSignOut} disabled={busy}>
                    {t("profileSignOut")}
                  </button>
                )}
              </div>
            </form>

            {changePasswordOpen ? (
              <form
                className="daily-form profile-form profile-change-password"
                onSubmit={onChangePassword}
                aria-busy={busy}
              >
                <label>
                  {t("profileCurrentPassword")}
                  <input
                    type="password"
                    name="current-password"
                    autoComplete="current-password"
                    value={form.currentPassword}
                    onChange={(event) => field("currentPassword", event.target.value)}
                    required
                  />
                </label>
                <label>
                  {t("profileNewPassword")}
                  <input
                    type="password"
                    name="new-password"
                    autoComplete="new-password"
                    value={form.newPassword}
                    onChange={(event) => field("newPassword", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <label>
                  {t("profilePasswordConfirm")}
                  <input
                    type="password"
                    name="confirm-password"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={(event) => field("confirm", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <p className="profile-hint">{t("profilePasswordHint")}</p>
                <div className="daily-actions">
                  <button type="submit" disabled={busy}>
                    {busy ? working : t("profileChangePassword")}
                  </button>
                  <button type="button" className="ghost" onClick={closeChangePassword} disabled={busy}>
                    {t("close")}
                  </button>
                </div>
              </form>
            ) : (
              <div className="daily-actions profile-change-password-toggle">
                <button type="button" className="ghost" onClick={() => setChangePasswordOpen(true)} disabled={busy}>
                  {t("profileChangePassword")}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="profile-modes" role="tablist" aria-label={t("profileTitle")}>
              <button type="button" className={mode === "signin" ? "is-on" : ""} onClick={() => setMode("signin")} disabled={busy}>
                {t("profileSignIn")}
              </button>
              <button type="button" className={mode === "create" ? "is-on" : ""} onClick={() => setMode("create")} disabled={busy}>
                {t("profileNeedAccount")}
              </button>
              <button type="button" className={mode === "reset" ? "is-on" : ""} onClick={() => setMode("reset")} disabled={busy}>
                {t("profileForgot")}
              </button>
            </div>

            {mode === "create" ? (
              <form className="daily-form profile-form" onSubmit={onCreate} aria-busy={busy}>
                <label>
                  {t("profileName")}
                  <input
                    type="text"
                    name="name"
                    autoComplete="nickname"
                    value={form.name}
                    onChange={(event) => field("name", event.target.value)}
                  />
                </label>
                <label>
                  {t("profileEmail")}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => field("email", event.target.value)}
                    required
                  />
                </label>
                <label>
                  {t("profilePassword")}
                  <input
                    type="password"
                    name="new-password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(event) => field("password", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <label>
                  {t("profilePasswordConfirm")}
                  <input
                    type="password"
                    name="confirm-password"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={(event) => field("confirm", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <p className="profile-hint">{t("profilePasswordHint")}</p>
                <div className="daily-actions">
                  <button type="submit" disabled={busy}>
                    {busy ? working : t("profileCreate")}
                  </button>
                </div>
              </form>
            ) : null}

            {mode === "signin" ? (
              <form className="daily-form profile-form" onSubmit={onSignIn} aria-busy={busy}>
                <label>
                  {t("profileEmail")}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => field("email", event.target.value)}
                    required
                  />
                </label>
                <label>
                  {t("profilePassword")}
                  <input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    value={form.password}
                    onChange={(event) => field("password", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <div className="daily-actions">
                  <button type="submit" disabled={busy}>
                    {busy ? working : t("profileSignIn")}
                  </button>
                </div>
              </form>
            ) : null}

            {mode === "reset" ? (
              <form className="daily-form profile-form" onSubmit={onReset} aria-busy={busy}>
                <label>
                  {t("profileEmail")}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => field("email", event.target.value)}
                    required
                  />
                </label>
                <label>
                  {t("profileNewPassword")}
                  <input
                    type="password"
                    name="new-password"
                    autoComplete="new-password"
                    value={form.newPassword}
                    onChange={(event) => field("newPassword", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <label>
                  {t("profilePasswordConfirm")}
                  <input
                    type="password"
                    name="confirm-password"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={(event) => field("confirm", event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <p className="profile-hint">{t("profilePasswordHint")}</p>
                <div className="daily-actions">
                  <button type="submit" disabled={busy}>
                    {busy ? working : t("profileReset")}
                  </button>
                </div>
              </form>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
