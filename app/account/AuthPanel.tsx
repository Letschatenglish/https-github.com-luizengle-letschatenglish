"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import styles from "./AuthPanel.module.css";

type Mode = "login" | "register" | "recover" | "reset";

export default function AuthPanel({ mode }: { mode: Mode }) {
  const searchParams = useSearchParams();
  const requestedReturnTo = searchParams.get("returnTo") || "";
  const returnTo =
    requestedReturnTo.startsWith("/") && !requestedReturnTo.startsWith("//")
      ? requestedReturnTo
      : "/my-progress";
  const returnQuery = `?returnTo=${encodeURIComponent(returnTo)}`;
  const returningToAcademy = returnTo.startsWith("/academy");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const resetToken = searchParams.get("token") || "";

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIssuedRecoveryCode("");
    setResetUrl("");

    if ((mode === "register" && password !== confirm) || (mode === "reset" && newPassword !== confirm)) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      const endpoint =
        mode === "register"
          ? "/api/auth/register"
          : mode === "recover"
            ? "/api/auth/request-reset"
            : mode === "reset"
              ? "/api/auth/reset-password"
              : "/api/auth/login";

      const payload =
        mode === "recover"
          ? { username, recoveryCode, returnTo }
          : mode === "reset"
            ? { token: resetToken, newPassword }
          : { username, password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      if (mode === "register") {
        setIssuedRecoveryCode(data.recoveryCode || "");
        setSuccess("Account created. You are signed in.");
        return;
      }

      if (mode === "recover") {
        setResetUrl(data.resetUrl || "");
        setSuccess("Recovery code accepted. Use the secure reset link below within 15 minutes.");
        return;
      }

      if (mode === "reset") {
        setIssuedRecoveryCode(data.recoveryCode || "");
        setSuccess("Password changed. Save the new recovery code below, then log in.");
        return;
      }

      window.location.href = returnTo;
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const heading =
    mode === "register"
      ? "Create your student account"
      : mode === "recover"
        ? "Start password reset"
        : mode === "reset"
          ? "Choose a new password"
          : "Welcome back";

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.hero}>
          <p className={styles.eyebrow}>Let&apos;s Chat English</p>
          <h1 className={styles.title}>{heading}</h1>
          <p className={styles.lead}>
            Your account exists only so your game scores and learning progress can
            be saved on the server and restored when you use another device or
            clear your browser data.
          </p>
        </section>

        <aside className={styles.privacy}>
          <strong>🔐 Privacy-first student account</strong>
          No email, phone number, address, or legal name is requested. Choose any
          nickname you want. These accounts are not used for marketing, recruiting,
          or contacting students. Please do not enter personal contact information
          in your nickname.
        </aside>

        <section className={styles.card}>
          <nav className={styles.tabs} aria-label="Account options">
            <Link
              href={`/login${returnQuery}`}
              className={`${styles.tab} ${mode === "login" ? styles.activeTab : ""}`}
            >
              Log in
            </Link>
            <Link
              href={`/create-account${returnQuery}`}
              className={`${styles.tab} ${mode === "register" ? styles.activeTab : ""}`}
            >
              Create account
            </Link>
          </nav>

          <form className={styles.form} onSubmit={submit}>
            {mode !== "reset" && <div className={styles.field}>
              <label htmlFor="username">Nickname</label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={30}
                required
              />
              <div className={styles.help}>
                Use any nickname. Do not enter your email address, phone number, or
                other contact information.
              </div>
            </div>}

            {mode === "recover" ? (
              <>
                <div className={styles.field}>
                  <label htmlFor="recovery">Recovery code</label>
                  <input
                    id="recovery"
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value)}
                    autoCapitalize="characters"
                    required
                  />
                </div>

              </>
            ) : mode === "reset" ? (
              <>
                {!resetToken && (
                  <div className={styles.error}>
                    This reset link is missing its token. Start again from Forgot password.
                  </div>
                )}
                <div className={styles.field}>
                  <label htmlFor="new-password">New password</label>
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="confirm">Confirm new password</label>
                  <input
                    id="confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div className={styles.field}>
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                  <div className={styles.help}>
                    At least 8 characters. Your password is stored as a secure hash,
                    not as readable text.
                  </div>
                </div>

                {mode === "register" && (
                  <div className={styles.field}>
                    <label htmlFor="confirm">Confirm password</label>
                    <input
                      id="confirm"
                      type="password"
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      minLength={8}
                      required
                    />
                  </div>
                )}
              </>
            )}

            {error && <div className={styles.error}>{error}</div>}
            {success && <div className={styles.success}>{success}</div>}

            <button className={styles.button} type="submit" disabled={busy || (mode === "reset" && !resetToken)}>
              {busy
                ? "Please wait…"
                : mode === "register"
                  ? "Create account"
                  : mode === "recover"
                    ? "Create secure reset link"
                    : mode === "reset"
                      ? "Save new password"
                      : "Log in"}
            </button>
          </form>

          {resetUrl && (
            <Link className={styles.secondaryLink} href={resetUrl}>
              Continue to choose a new password →
            </Link>
          )}

          {issuedRecoveryCode && (
            <div className={styles.recovery}>
              <strong>Save this recovery code.</strong>
              <p>
                We do not ask for an email address, so this code is how you can reset
                your password later.
              </p>
              <code className={styles.code}>{issuedRecoveryCode}</code>
              {mode === "register" && (
                <p>
                  Your account is already signed in. After saving the code, you can
                  continue to your learning activities.
                </p>
              )}
            </div>
          )}

          {mode === "login" && (
            <Link className={styles.secondaryLink} href={`/recover-account${returnQuery}`}>
              Forgot your password? Start a secure reset.
            </Link>
          )}

          {mode === "register" && issuedRecoveryCode && (
            <Link className={styles.secondaryLink} href={returnTo}>
              {returningToAcademy ? "Continue to Academy" : "Continue to My Progress"} →
            </Link>
          )}

          {mode === "reset" && issuedRecoveryCode && (
            <Link className={styles.secondaryLink} href={`/login${returnQuery}`}>
              Return to login →
            </Link>
          )}

          <p className={styles.disclaimer}>
            The account is pseudonymous rather than a promise of absolute anonymity:
            normal website security infrastructure may process technical connection
            information. We intentionally do not ask students for personal contact
            details.
          </p>
        </section>
      </div>
    </main>
  );
}
