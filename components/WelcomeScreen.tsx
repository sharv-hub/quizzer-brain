<section className="relative z-10 flex w-full max-w-[740px] flex-col items-center justify-center rounded-3xl border-[3px] border-violet-100 bg-white px-6 py-7 text-center shadow-[0_14px_50px_rgba(125,77,222,0.18)] sm:px-12 sm:py-9">
  <div className="relative mx-auto mb-3.5 flex h-28 w-28 flex-col items-center justify-end sm:h-32 sm:w-32">
    <svg
      className="pointer-events-none mb-1 h-9 w-28 sm:h-10 sm:w-32"
      viewBox="0 0 112 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M56 2v7M27 8l4 7m54-7-4 7M42 3l2 7m26-7-2 7"
        stroke="#FBBF24"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="m17 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Zm78-2 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z"
        fill="#FCD34D"
      />
    </svg>
    <div className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-[#7c2ae8] to-[#930de8] text-5xl font-black text-white shadow-[0_12px_24px_rgba(124,42,232,0.35)] sm:h-24 sm:w-24 sm:text-6xl">
      Q
    </div>
  </div>

  <h1 className="text-[36px] font-black leading-[1.05] tracking-tight sm:text-[48px]">
    <span className="block text-[#14133b]">Welcome to</span>
    <span className="mt-1 block text-[42px] leading-[1.05] sm:text-[58px]">
      <span className="text-[#14133b]">Quizzer</span>
      <span className="bg-gradient-to-r from-[#7c2ae8] to-[#b224ef] bg-clip-text text-transparent">
        Brain
      </span>
    </span>
  </h1>

  <div className="mx-auto mt-3.5 flex w-full max-w-[580px] items-center gap-3 sm:mt-4">
    <span className="h-px flex-1 bg-violet-200" />
    <p className="text-sm leading-5 text-slate-600 sm:whitespace-nowrap sm:text-[17px]">
      Turn notes and whiteboards into flashcards &amp; quizzes
    </p>
    <span className="h-px flex-1 bg-violet-200" />
  </div>

  <button
    type="button"
    onClick={continueToApp}
    disabled={isClosing}
    className="mt-5 inline-flex items-center gap-3 self-center rounded-full bg-gradient-to-r from-[#7c2ae8] to-[#d020b4] px-10 py-3.5 text-base font-extrabold text-white shadow-[0_12px_24px_rgba(168,55,235,0.35)] transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600 disabled:cursor-default sm:mt-6 sm:px-11 sm:py-4 sm:text-lg"
  >
    <span>Click to continue</span>
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </button>
</section>
