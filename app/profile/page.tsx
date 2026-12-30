"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function ProfilePage() {
  const [supabase] = useState(() => createSupabaseBrowserClient());
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    });

    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError) {
        setError(authError.message);
      } else {
        setUser(data.user ?? null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [supabase]);

  const metadata = user?.user_metadata as
    | { username?: string; avatar_url?: string; full_name?: string }
    | undefined;
  const displayName =
    metadata?.username || metadata?.full_name || user?.email?.split("@")[0] || "Student";

  return (
    <main className="qb-auth-page">
      <section className="qb-auth-page-card" aria-labelledby="profile-title">
        <div className="qb-auth-brand">
          <span aria-hidden="true">Q</span>
          <strong>Quizzer Brain</strong>
        </div>

        {loading ? (
          <p className="qb-auth-lead">Loading your profile...</p>
        ) : error ? (
          <>
            <h1 id="profile-title">Could not load profile</h1>
            <p className="qb-auth-lead" role="alert">{error}</p>
          </>
        ) : user ? (
          <>
            <h1 id="profile-title">Your profile</h1>
            <div className="qb-avatar-picker">
              {metadata?.avatar_url ? (
                <img
                  src={metadata.avatar_url}
                  alt=""
                  className="qb-profile-avatar qb-avatar-preview-image"
                />
              ) : (
                <span className="qb-profile-avatar qb-profile-avatar-fallback qb-avatar-preview-fallback">
                  {displayName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div>
                <strong>{displayName}</strong>
                <p className="qb-auth-lead">{user.email}</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <h1 id="profile-title">Sign in to view your profile</h1>
            <p className="qb-auth-lead">Your profile is available after you sign in.</p>
            <Link href="/auth?mode=login" className="qb-auth-submit flex w-full items-center justify-center no-underline">
              Log in
            </Link>
          </>
        )}

        <Link href="/" className="qb-auth-back no-underline">
          <span aria-hidden="true">←</span> Back to the app
        </Link>
      </section>
    </main>
  );
}
