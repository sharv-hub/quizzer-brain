"use client";

import { Suspense, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryError = searchParams.get("error");
  const queryMessage = searchParams.get("message");
  const [supabase] = useState(() => createSupabaseBrowserClient());
  const [mode, setMode] = useState<"login" | "signup">(
    searchParams.get("mode") === "signup" ? "signup" : "login"
  );
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendingCode, setResendingCode] = useState(false);
  const [confirmingEmail, setConfirmingEmail] = useState(false);
  const [confirmationSucceeded, setConfirmationSucceeded] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const displayedStatus =
    status ||
    (queryError
      ? queryMessage
        ? `${queryError}: ${queryMessage}`
        : queryError
      : "");

  function goBack() {
    router.replace("/");
    router.refresh();
  }

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setStatus(error.message);
          setSessionChecked(true);
        } else if (data.session?.user) {
          router.replace("/");
          router.refresh();
        } else {
          setSessionChecked(true);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStatus(error instanceof Error ? error.message : "Could not check your account.");
        setSessionChecked(true);
      });

    return () => {
      active = false;
    };
  }, [router, supabase]);

  async function submitAuth(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    setBusy(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.replace("/");
        router.refresh();
      } else {
        if (!username.trim()) throw new Error("Please enter a username.");
        if (password.length < 6) throw new Error("Password must be at least 6 characters.");

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              username: username.trim(),
              avatar_url: avatarUrl,
              full_name: username.trim(),
            },
          },
        });
        if (error) throw error;

        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setConfirmingEmail(true);
          setStatus(`We sent a 6-digit confirmation code to ${email.trim()}.`);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Authentication failed.";
      setStatus(
        /email.*rate limit|rate limit.*email/i.test(message)
          ? "Supabase temporarily blocked signup emails because its email limit was reached. Wait before trying again. To prevent this for users, configure custom SMTP or adjust the email limit in Supabase Dashboard → Authentication → Rate Limits."
          : message
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitOtp(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    setBusy(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otp,
        type: "signup",
      });
      if (error) throw error;

      setConfirmationSucceeded(true);
      setStatus("Successfully confirmed!");
      router.refresh();
      window.setTimeout(() => router.replace("/"), 1000);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Email confirmation failed.");
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    setStatus("");
    setResendingCode(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
      });
      if (error) throw error;
      setStatus(`A new confirmation code was sent to ${email.trim()}.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not resend the confirmation code.");
    } finally {
      setResendingCode(false);
    }
  }

  function handleAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose an image file.");
      return;
    }
    if (file.size > 800 * 1024) {
      setStatus("Choose a profile picture smaller than 800 KB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  }

  if (!sessionChecked) {
    return (
      <main className="qb-auth-page">
        <section className="qb-auth-page-card">Checking your account...</section>
      </main>
    );
  }

  return (
    <main className="qb-auth-page">
      <section className="qb-auth-page-card" aria-labelledby="auth-title">
        {confirmingEmail ? (
          <div className="qb-profile-created">
            <h1 id="auth-title">Confirm your email</h1>
            <p>
              Enter the 6-digit code sent to <strong>{email}</strong>.
            </p>
            <form onSubmit={submitOtp} className="qb-auth-form qb-auth-page-form">
              <label htmlFor="signup-otp">6-digit code</label>
              <input
                id="signup-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]{6}"
                autoComplete="one-time-code"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                required
                disabled={confirmationSucceeded}
              />
              {displayedStatus && <p className="qb-auth-status">{displayedStatus}</p>}
              <button
                type="submit"
                className="qb-auth-submit"
                disabled={busy || confirmationSucceeded}
              >
                {confirmationSucceeded
                  ? "Successfully confirmed!"
                  : busy
                    ? "Confirming..."
                    : "Confirm Email"}
              </button>
            </form>
            <button
              type="button"
              className="qb-auth-back"
              onClick={resendCode}
              disabled={resendingCode || confirmationSucceeded}
            >
              {resendingCode ? "Sending code..." : "Resend code"}
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="qb-auth-back" onClick={goBack} aria-label="Go back">
              <span aria-hidden="true">←</span> Back
            </button>

            <div className="qb-auth-brand">
              <span aria-hidden="true">Q</span>
              <strong>Quizzer Brain</strong>
            </div>

            <h1 id="auth-title">
              {mode === "login" ? "Welcome back" : "Create your profile"}
            </h1>
            <p className="qb-auth-lead">
              {mode === "login"
                ? "Sign in to save and reopen your study packs."
                : "Set up your profile and start building your personal study library."}
            </p>

            <div className="qb-auth-page-tabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setStatus("");
                  router.replace("/auth?mode=login", { scroll: false });
                }}
              >
                Log in
              </button>
              <button
                type="button"
                className={mode === "signup" ? "active" : ""}
                onClick={() => {
                  setMode("signup");
                  setStatus("");
                  router.replace("/auth?mode=signup", { scroll: false });
                }}
              >
                Create profile
              </button>
            </div>

            <form onSubmit={submitAuth} className="qb-auth-form qb-auth-page-form">
              {mode === "signup" && (
                <>
                  <div className="qb-avatar-picker">
                    <label className="qb-avatar-preview" htmlFor="profile-picture">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="Profile preview" />
                      ) : (
                        <span>{username ? username.slice(0, 1).toUpperCase() : "+"}</span>
                      )}
                    </label>
                    <div>
                      <strong>Profile picture</strong>
                      <label htmlFor="profile-picture" className="qb-avatar-upload">
                        Choose image
                      </label>
                      <input
                        id="profile-picture"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatar}
                        hidden
                      />
                    </div>
                  </div>
                  <label>
                    Username
                    <input
                      type="text"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Your username"
                      required
                      autoComplete="username"
                    />
                  </label>
                </>
              )}

              <label>
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                />
              </label>

              {displayedStatus && <p className="qb-auth-status">{displayedStatus}</p>}

              <button type="submit" className="qb-auth-submit" disabled={busy}>
                {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create profile"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="qb-auth-page">
          <section className="qb-auth-page-card">Loading...</section>
        </main>
      }
    >
      <AuthContent />
    </Suspense>
  );
}
