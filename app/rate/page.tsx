"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type RatingEntry = {
  id: string;
  name?: string | null;
  rating: number;
  comment: string;
  created_at: string;
};

export default function RatePage() {
  const [supabase] = useState(() => createSupabaseBrowserClient());
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [ratings, setRatings] = useState<RatingEntry[]>([]);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [ratingsError, setRatingsError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const getCurrentUser = useCallback(async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError") throw error;
    return data.user;
  }, [supabase]);

  const loadRatings = useCallback(async () => {
    try {
      const user = await getCurrentUser();

      const userEmail = user?.email?.toLowerCase();
      const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.toLowerCase();
      const admin = Boolean(userEmail && userEmail === adminEmail);
      setIsAdmin(admin);

      if (admin) {
        const { data, error } = await supabase
          .from("reviews")
          .select("id, name, rating, comment, created_at")
          .order("created_at", { ascending: false });
        if (error) throw error;
        setRatings(data ?? []);
      } else {
        const { data, error } = await supabase
          .from("public_reviews")
          .select("id, rating, comment, created_at")
          .order("created_at", { ascending: false });
        if (error) throw error;
        setRatings(data ?? []);
      }

      setRatingsError("");
    } catch (error) {
      setRatingsError(
        error instanceof Error ? error.message : "Could not load ratings."
      );
    } finally {
      setLoadingRatings(false);
    }
  }, [getCurrentUser, supabase]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void loadRatings();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loadRatings]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!comment.trim()) {
      setSubmitMessage("Write a few words about the app before submitting.");
      return;
    }

    setSubmitting(true);
    setSubmitMessage("");

    try {
      const user = await getCurrentUser();

      const { error } = await supabase.from("reviews").insert({
        user_id: user?.id ?? null,
        name: name.trim() || "Anonymous",
        rating,
        comment: comment.trim(),
      });

      if (error) throw error;

      setSubmitMessage("Thanks for rating Quizzer Brain!");
      setName("");
      setComment("");
      setLoadingRatings(true);
      await loadRatings();
    } catch (error) {
      setSubmitMessage(
        error instanceof Error ? error.message : "Could not submit your rating."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-dvh bg-gradient-to-br from-[#eee7ff] via-[#fbf9ff] to-[#f5efff] px-4 py-12">
      <div className="mx-auto max-w-2xl rounded-3xl border border-violet-100 bg-white p-8 shadow-[0_14px_50px_rgba(125,77,222,0.14)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:underline"
        >
          ← Back to Quizzer Brain
        </Link>

        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#14133b]">
          Rate Quizzer<span className="text-violet-600">Brain</span>
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your feedback to help us make studying even better.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <fieldset>
            <legend className="text-sm font-bold text-[#14133b]">Your Rating</legend>
            <div className="mt-2 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoveredRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    aria-pressed={rating === star}
                    className={`text-4xl transition-transform hover:scale-110 ${
                      active ? "text-amber-400" : "text-slate-200"
                    }`}
                  >
                    ★
                  </button>
                );
              })}
              <span className="ml-2 text-sm font-semibold text-slate-600">
                {rating} / 5
              </span>
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="rating-name"
              className="block text-sm font-bold text-[#14133b]"
            >
              Your Name{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="rating-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Anonymous"
              className="mt-1.5 w-full rounded-xl border border-violet-200 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
            />
          </div>

          <div>
            <label
              htmlFor="rating-comment"
              className="block text-sm font-bold text-[#14133b]"
            >
              Write about the app
            </label>
            <textarea
              id="rating-comment"
              rows={5}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="What do you think about Quizzer Brain?"
              className="mt-1.5 w-full resize-none rounded-xl border border-violet-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              required
            />
          </div>

          {submitMessage && (
            <p
              role="status"
              className="rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-800"
            >
              {submitMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-6 py-3.5 text-base font-extrabold text-white shadow-[0_10px_24px_rgba(168,55,235,0.3)] transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Rating"}
          </button>
        </form>

        <section className="mt-10 border-t border-violet-100 pt-6">
          <h2 className="text-xl font-black text-[#14133b]">
            {isAdmin ? "Submitted Ratings" : "Ratings"}
          </h2>
          {ratingsError && (
            <p role="alert" className="mt-3 text-sm text-rose-700">
              {ratingsError}
            </p>
          )}
          {loadingRatings ? (
            <p className="mt-3 text-sm text-slate-600">Loading ratings...</p>
          ) : !ratingsError && ratings.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">No ratings yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {ratings.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-violet-100 bg-violet-50/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[#14133b]">
                      {isAdmin ? entry.name || "Anonymous" : "Anonymous"}
                    </p>
                    <time
                      dateTime={entry.created_at}
                      className="text-xs text-slate-500"
                    >
                      {new Date(entry.created_at).toLocaleDateString()}
                    </time>
                  </div>
                  <p
                    className="mt-1 text-amber-500"
                    aria-label={`${entry.rating} out of 5 stars`}
                  >
                    {"★".repeat(entry.rating)}
                    <span className="text-slate-300">
                      {"★".repeat(5 - entry.rating)}
                    </span>
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {entry.comment}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
