import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="studio-bg flex flex-1 items-center justify-center px-6 py-16 text-slate-900">
      <section className="w-full max-w-2xl rounded-3xl border border-violet-100 bg-white/85 p-8 shadow-xl shadow-violet-900/10 sm:p-12">
        <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-fuchsia-600">
          About Quizzer Brain
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
          Study smarter,{" "}
          <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
            one note at a time.
          </span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Quizzer Brain is a student study app that turns notes and whiteboards
          into flashcards and quizzes, helping make review more active and
          engaging.
        </p>
        <div className="mt-10 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 p-[1px]">
          <div className="rounded-2xl bg-white px-6 py-5">
            <p className="text-sm font-medium text-slate-500">Created with care</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              Built by Sharvesh
            </p>
          </div>
        </div>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 font-bold text-white transition hover:opacity-90"
        >
          Back to Quizzer Brain
        </Link>
      </section>
    </main>
  );
}
