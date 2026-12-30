"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthBar({ onAuthChange }: { onAuthChange?: (user: User | null) => void }) {
  const [supabase] = useState(() => createSupabaseBrowserClient());
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      onAuthChange?.(data.user ?? null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      onAuthChange?.(nextUser);
    });

    return () => sub.subscription.unsubscribe();
  }, [supabase, onAuthChange]);

  async function signOut() {
    await supabase.auth.signOut();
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

  if (user) {
    return (
      <div className="qb-profile-wrap">
        <div className="qb-profile-chip">
          {profileAvatar ? (
            <img src={profileAvatar} alt="" className="qb-profile-avatar" />
          ) : (
            <span className="qb-profile-avatar qb-profile-avatar-fallback">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="qb-profile-name">{displayName}</span>
        </div>
        <button type="button" onClick={signOut} className="qb-profile-signout">
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="qb-account-actions">
      <button type="button" onClick={() => openAuth("login")} className="qb-login-btn">
        Log in
      </button>
      <button type="button" onClick={() => openAuth("signup")} className="qb-signup-btn">
        Create profile
      </button>
    </div>
  );
}
