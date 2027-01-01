"use client";

import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function ReviewPage() {
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMsg("Please write a short review before submitting.");
      setStatus("error");
      return;
    }

    setStatus("saving");
    setErrorMsg("");

    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase.from("reviews").insert({
      user_id: userData.user?.id ?? null,
      name: name.trim() || "Anonymous Student",
      rating,
      comment: comment.trim(),
    });

    if (error) {
      setErrorMsg(error.message);
      setStatus("error");
      return;
    }

    setStatus("done");
    setComment("");
    setName("");
  }

  return (
    <main className="min-h-dvh bg-gradient-to-br from-[#eee7ff] via-[#fbf9ff] to-[#f5efff] px-4 py-12">
      <div className="mx-auto max-w-xl rounded-3xl border border-violet-100 bg-white p-8 shadow-[0_14px_50px_rgba(125,77,222,0.14)] sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700 hover:underline"
        >
          ← Back to QuizzerBrain
        </Link>

        <h1 className="mt-4 text-3xl font-black tracking-tight text-[#14133b]">
          Rate Quizzer<span className="text-violet-600">Brain</span>
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your feedback to help us make studying even better.
        </p>

        {status === "done" ? (
          <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <p className="text-lg font-bold text-emerald-800">
              Thanks for your review! ⭐
            </p>
            <p className="mt-1 text-sm text-emerald-700">
              Your feedback has been saved.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="block text-sm font-bold text-[#14133b]">
                Your Rating
              </label>
              <div className="mt-2 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hovered || rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHovered(star)}
                      onMouseLeave={() => setHovered(0)}
                      aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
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
            </div>

            <div>
              <label
                htmlFor="reviewer-name"
                className="block text-sm font-bold text-[#14133b]"
              >
                Your Name <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="reviewer-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sarvesh"
                className="mt-1.5 w-full rounded-xl border border-violet-200 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
              />
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="block text-sm font-bold text-[#14133b]"
              >
                Write your review
              </label>
              <textarea
                id="review-comment"
                rows={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you like about QuizzerBrain? What should we improve?"
                className="mt-1.5 w-full resize-none rounded-xl border border-violet-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
                required
              />
            </div>

            {status === "error" && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "saving"}
              className="w-full rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-6 py-3.5 text-base font-extrabold text-white shadow-[0_10px_24px_rgba(168,55,235,0.3)] transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {status === "saving" ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}