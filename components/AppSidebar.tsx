import type { ReactNode } from "react";
import Link from "next/link";

type AppSection = "home" | "flashcards" | "pvp" | "quiz" | "packs" | "settings";
type IconName = "home" | "cards" | "swords" | "trophy" | "box" | "settings";

const NAV_ITEMS: Array<{ label: string; href: string; icon: IconName; section: AppSection }> = [
  { label: "Home", href: "/", icon: "home", section: "home" },
  { label: "Flashcards", href: "/flashcards", icon: "cards", section: "flashcards" },
  { label: "PVP Duel", href: "/pvp", icon: "swords", section: "pvp" },
  { label: "Quizzes", href: "/quiz", icon: "trophy", section: "quiz" },
  { label: "Study Packs", href: "/#saved-packs", icon: "box", section: "packs" },
  { label: "Settings", href: "/profile", icon: "settings", section: "settings" },
];

function SidebarIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
    cards: (
      <>
        <rect x="5" y="7" width="14" height="14" rx="2" />
        <path d="M8 4h11a2 2 0 0 1 2 2v12M8 11h8M8 15h5" />
      </>
    ),
    swords: (
      <>
        <path d="m5 4 15 15M4 5l3-1 1 3-3 3-3-1zm15 15 1-3-3-1-3 3 1 3z" />
        <path d="m19 4-6 6M5 20l6-6" />
      </>
    ),
    trophy: <path d="M8 4h8v3h4v2a5 5 0 0 1-4.1 4.9A5 5 0 0 1 13 16v2h4v3H7v-3h4v-2a5 5 0 0 1-2.9-2.1A5 5 0 0 1 4 9V7h4zm0 5H6a3 3 0 0 0 2.4 2.9A8 8 0 0 1 8 9zm8 0a8 8 0 0 1-.4 2.9A3 3 0 0 0 18 9z" />,
    box: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" />
        <path d="m4.5 7.7 7.5 4.2 7.5-4.2M12 12v8.5" />
      </>
    ),
    settings: (
      <>
        <path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z" />
        <path d="m19.4 13.5 1.1.9-1.6 2.8-1.4-.5a7.8 7.8 0 0 1-1.6.9l-.2 1.5h-3.3l-.2-1.5a7.8 7.8 0 0 1-1.6-.9l-1.4.5-1.6-2.8 1.1-.9a7 7 0 0 1 0-1.8l-1.1-.9 1.6-2.8 1.4.5a7.8 7.8 0 0 1 1.6-.9l.2-1.5h3.3l.2 1.5a7.8 7.8 0 0 1 1.6.9l1.4-.5 1.6 2.8-1.1.9a7 7 0 0 1 0 1.8Z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill={name === "home" ? "currentColor" : "none"}
      stroke={name === "home" ? "none" : "currentColor"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function BrainLogo() {
  return (
    <svg viewBox="0 0 100 88" className="h-[68px] w-[78px]" aria-hidden="true">
      <defs>
        <filter id="pvp-sidebar-brain-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d="M50 20V12M36 23l-5-7m33 7 5-7" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M47 25c-8-10-24-3-23 8-10 4-11 19-2 24-4 12 5 22 17 20 5 9 16 9 21 2 12 4 21-5 18-16 8-7 5-20-4-23 2-13-13-21-23-15-1 0-2 0-4 0Z"
        fill="#7c3aed"
        stroke="#d8b4fe"
        strokeWidth="3"
        filter="url(#pvp-sidebar-brain-glow)"
      />
      <path
        d="M49 28v45M43 32c-7-5-13 1-9 7-7 4-4 12 2 13-5 7 1 13 7 11m14-31c7-5 13 1 9 7 7 4 4 12-2 13 5 7-1 13-7 11M44 40l5 4-5 5m12-9-5 4 5 5M43 57l6 4m8-4-5 4"
        fill="none"
        stroke="#e9d5ff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AppSidebar({
  activeSection,
  pvpHref = "/",
}: {
  activeSection: AppSection;
  pvpHref?: string;
}) {
  return (
    <aside className="relative hidden w-[220px] shrink-0 flex-col justify-between overflow-hidden bg-gradient-to-b from-[#2b0c59] via-[#270b52] to-[#190738] px-4 py-6 text-white md:flex">
      <div className="relative z-10">
        <Link href="/" className="flex flex-col items-center text-center">
          <BrainLogo />
          <span className="mt-1 text-[21px] font-extrabold leading-tight text-white">
            Quizzer{" "}
            <span className="bg-gradient-to-r from-[#a855f7] to-[#e879f9] bg-clip-text text-transparent">
              Brain
            </span>
          </span>
        </Link>

        <nav className="mt-8 space-y-1.5 text-sm font-medium" aria-label="Main navigation">
          {NAV_ITEMS.map(({ label, href, icon, section }) => {
            const active = section === activeSection;
            return (
              <Link
                key={label}
                href={section === "pvp" ? pvpHref : href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 transition ${
                  active
                    ? "bg-gradient-to-r from-[#6d28d9] to-[#9333ea] font-semibold text-white shadow-lg shadow-purple-900/50"
                    : "text-violet-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <SidebarIcon name={icon} />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="relative z-10 pb-2 pt-10 text-center">
        <p className="-rotate-6 font-[cursive] text-lg font-semibold italic leading-tight text-white">
          Challenge Your
          <br />
          Mind!
        </p>
        <svg viewBox="0 0 160 30" className="mx-auto mt-1 h-5 w-32" fill="none" aria-hidden="true">
          <path d="M5 22c40-25 91-25 150-3" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </div>

      <svg viewBox="0 0 220 140" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 h-36 w-full opacity-50" aria-hidden="true">
        <path d="M0 94c41-40 73-25 104 0s71 35 116-5v51H0z" fill="#6d28d9" opacity=".36" />
        <path d="M0 117c43-33 79-19 114 2s68 27 106-6v27H0z" fill="#a855f7" opacity=".25" />
      </svg>
    </aside>
  );
}
