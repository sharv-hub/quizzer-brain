"use client";

import { useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthBar({ onAuthChange }: { onAuthChange?: (user: User | null) => void }) {
  const [supabase] = useState(() => createSupabaseBrowserClient());
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  // Keep latest callback without re-triggering the auth effect on every render
  const onAuthChangeRef = useRef(onAuthChange);
  useEffect(() => {
    onAuthChangeRef.current = onAuthChange;
  }, [onAuthChange]);

  useEffect(() => {
    let active = true;
    let authStateEventReceived = false;

    const syncUser = (nextUser: User | null) => {
      if (!active) return;
      setUser(nextUser);
      onAuthChangeRef.current?.(nextUser);
      setLoading(false);
    };

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      authStateEventReceived = true;
      setAuthError("");
      syncUser(session?.user ?? null);
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active || authStateEventReceived) return;
        if (data.session?.user) {
          syncUser(data.session.user);
        } else {
          return supabase.auth.getUser().then(({ data: userData, error }) => {
            if (!active || authStateEventReceived) return;
            if (error && !error.message.toLowerCase().includes("session missing")) {
              setAuthError(error.message);
            }
            syncUser(userData.user ?? null);
          });
        }
      })
      .catch((error: unknown) => {
        if (!active || authStateEventReceived) return;
        setAuthError(error instanceof Error ? error.message : "Could not load your account.");
        setLoading(false);
      });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(error.message);
      return;
    }
    setUser(null);
    onAuthChangeRef.current?.(null);
    router.replace("/");
    router.refresh();
  }

  function openAuth(mode: "login" | "signup") {
    router.push(`/auth?mode=${mode}`);
  }

  const metadata = user?.user_metadata as
    | { username?: string; avatar_url?: string; full_name?: string }
    | undefined;
  const displayName =
    metadata?.username || metadata?.full_name || user?.email?.split("@")[0] || "Student";
  const profileAvatar = metadata?.avatar_url || "";

  if (loading) return null;

  if (user) {
    return (
      <div className="qb-profile-wrap">
        <button
          type="button"
          onClick={() => router.push("/profile")}
          className="qb-profile-chip"
          aria-label={`Open ${displayName}'s profile`}
        >
          {profileAvatar ? (
            <img src={profileAvatar} alt="" className="qb-profile-avatar" />
          ) : (
            <span className="qb-profile-avatar qb-profile-avatar-fallback">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="qb-profile-name">Profile</span>
        </button>
        <button type="button" onClick={signOut} className="qb-profile-signout">
          Log out
        </button>
        {authError && (
          <p className="qb-auth-error" role="alert">
            {authError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="qb-account-actions">
      {authError && (
        <p className="qb-auth-error" role="alert">
          {authError}
        </p>
      )}
      <button type="button" onClick={() => openAuth("login")} className="qb-login-btn">
        Log in
      </button>
      <button type="button" onClick={() => openAuth("signup")} className="qb-signup-btn">
        Create profile
      </button>
    </div>
  );
}