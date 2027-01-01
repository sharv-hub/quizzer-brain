"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { AppSidebar } from "@/components/AppSidebar";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type McqQuestion = {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
};

type RoomRow = {
  id: string;
  code: string;
  host_id: string | null;
  guest_id: string | null;
  status: "waiting" | "playing" | "finished";
  pack_payload: McqQuestion[];
  host_score: number;
  guest_score: number;
  current_index: number;
  created_at: string;
};

type PresencePlayer = {
  nickname: string;
  role: "host" | "guest";
  gems: number;
  credits: number;
  ready?: boolean;
};

type BroadcastPayload =
  | { type: "START_GAME"; currentIndex: number }
  | {
      type: "SUBMIT_ANSWER";
      role: "host" | "guest";
      optionIndex: number;
      isCorrect: boolean;
      hostScore: number;
      guestScore: number;
      questionIndex: number;
    }
  | { type: "NEXT_QUESTION"; currentIndex: number }
  | { type: "FINISH_GAME"; hostScore: number; guestScore: number };

const CURRENCY_STORAGE_KEY = "quizzer_brain_wallet_v1";
const QUESTION_SECONDS = 15;
const GEM_REWARD = 5;
const HINT_COST = 20;

function PvpBrainGraphic() {
  return (
    <svg viewBox="0 0 140 130" className="h-28 w-32" aria-hidden="true">
      <path d="M70 18V8M51 23l-7-10m45 10 7-10" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
      <circle cx="70" cy="73" r="52" fill="#a78bfa" opacity=".18" />
      <path
        d="M68 35c-12-15-34-5-32 12-14 6-16 27-3 36-6 15 7 30 23 25 7 12 21 12 28 3 16 6 29-8 25-23 11-11 7-28-6-33 3-17-16-28-30-20-2 0-3 0-5 0Z"
        fill="#7c3aed"
        stroke="#c4b5fd"
        strokeWidth="4"
      />
      <path
        d="M69 40v60M60 45c-9-7-17 1-11 8-9 6-5 15 3 16-6 9 2 17 9 14m18-38c9-7 17 1 11 8 9 6 5 15-3 16 6 9-2 17-9 14M59 57l10 7-9 9m25-16-10 7 9 9"
        fill="none"
        stroke="#ede9fe"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PvpWaveDecoration() {
  return (
    <svg viewBox="0 0 500 280" className="pointer-events-none absolute bottom-0 right-0 h-64 w-[420px] select-none" preserveAspectRatio="none" aria-hidden="true">
      <path d="M500 20c-92 35-126 18-205 64S143 114 0 158v122h500Z" fill="#c4b5fd" opacity=".22" />
      <path d="M500 86c-97 15-147 47-228 58S109 165 0 208v72h500Z" fill="#a78bfa" opacity=".2" />
      <path d="M500 156c-106 10-172 35-263 38S102 213 0 244v36h500Z" fill="#7c3aed" opacity=".16" />
    </svg>
  );
}

function loadWallet(): { gems: number; credits: number } {
  if (typeof window === "undefined") return { gems: 0, credits: 100 };
  try {
    const raw = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (!raw) return { gems: 0, credits: 100 };
    const parsed = JSON.parse(raw) as { gems?: number; credits?: number };
    return {
      gems: typeof parsed.gems === "number" ? parsed.gems : 0,
      credits: typeof parsed.credits === "number" ? parsed.credits : 100,
    };
  } catch {
    return { gems: 0, credits: 100 };
  }
}

export default function PvpRoomPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = (params?.code ?? "").toUpperCase();

  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const [room, setRoom] = useState<RoomRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<"connecting" | "live" | "error">("connecting");

  const [nickname, setNickname] = useState<string>(() => {
    if (typeof window === "undefined") return "Player";
    return window.sessionStorage.getItem("quizzer_pvp_nick") || "Player";
  });
  const [role, setRole] = useState<"host" | "guest">("host");

  const [wallet, setWallet] = useState<{ gems: number; credits: number }>(() => loadWallet());
  const [sessionGemsEarned, setSessionGemsEarned] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [gemToast, setGemToast] = useState<string | null>(null);

  const [presencePlayers, setPresencePlayers] = useState<PresencePlayer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hostScore, setHostScore] = useState(0);
  const [guestScore, setGuestScore] = useState(0);
  const [status, setStatus] = useState<"waiting" | "playing" | "finished">("waiting");

  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [opponentStatus, setOpponentStatus] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Refs to prevent Realtime channel re-subscription on state updates
  const currentIndexRef = useRef(0);
  const nicknameRef = useRef(nickname);
  const walletRef = useRef(wallet);
  useEffect(() => {
    currentIndexRef.current = currentIndex;
    nicknameRef.current = nickname;
    walletRef.current = wallet;
  }, [currentIndex, nickname, wallet]);

  const rewardedQuestionsRef = useRef<Set<number>>(new Set());
  const hintedQuestionsRef = useRef<Set<number>>(new Set());
  const answeredQuestionsRef = useRef<Set<number>>(new Set());
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveWallet = useCallback((next: { gems: number; credits: number }) => {
    setWallet(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, JSON.stringify(next));
    }
  }, []);

  const questions: McqQuestion[] = useMemo(() => {
    if (!room?.pack_payload || !Array.isArray(room.pack_payload)) return [];
    return room.pack_payload;
  }, [room]);

  const activeQuestion = questions[currentIndex] ?? null;

  // 1. Fetch room + assign host/guest role once
  useEffect(() => {
    let active = true;

    async function initRoom() {
      if (!code) return;
      setLoading(true);
      setErrorMsg(null);

      const { data, error } = await supabase
        .from("pvp_rooms")
        .select("*")
        .eq("code", code)
        .single();

      if (!active) return;

      if (error || !data) {
        setErrorMsg("Room not found or expired. Start a fresh PvP Duel from Quizzer Brain.");
        setLoading(false);
        return;
      }

      const row = data as RoomRow;
      setRoom(row);
      setStatus(row.status);
      setCurrentIndex(row.current_index ?? 0);
      setHostScore(row.host_score ?? 0);
      setGuestScore(row.guest_score ?? 0);

      const urlRole = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("role") : null;
      const savedRole =
        urlRole === "guest" || urlRole === "host"
          ? urlRole
          :
        typeof window !== "undefined"
          ? (window.sessionStorage.getItem(`quizzer_pvp_role_${code}`) as "host" | "guest" | null)
          : null;

      let assignedRole: "host" | "guest" = savedRole ?? "host";
      if (!savedRole) {
        const { data: userData } = await supabase.auth.getUser();
        const uid = userData.user?.id ?? null;

        if (!row.host_id || (uid && row.host_id === uid)) {
          assignedRole = "host";
          if (!row.host_id && uid) {
            await supabase.from("pvp_rooms").update({ host_id: uid }).eq("id", row.id);
          }
        } else {
          assignedRole = "guest";
          if (!row.guest_id && uid) {
            await supabase.from("pvp_rooms").update({ guest_id: uid }).eq("id", row.id);
          }
        }

        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(`quizzer_pvp_role_${code}`, assignedRole);
        }
      }

      setRole(assignedRole);
      setLoading(false);
    }

    void initRoom();
    return () => {
      active = false;
    };
  }, [code, supabase]);

  const finishGame = useCallback(
    async (finalHost: number, finalGuest: number) => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      setStatus("finished");
      if (room?.id) {
        await supabase
          .from("pvp_rooms")
          .update({
            status: "finished",
            host_score: finalHost,
            guest_score: finalGuest,
          })
          .eq("id", room.id);
      }
    },
    [room?.id, supabase]
  );

  const moveToNextQuestion = useCallback(
    async (nextIdx: number, latestHost: number, latestGuest: number) => {
      if (nextIdx >= questions.length) {
        channelRef.current?.send({
          type: "broadcast",
          event: "duel",
          payload: { type: "FINISH_GAME", hostScore: latestHost, guestScore: latestGuest } satisfies BroadcastPayload,
        });
        await finishGame(latestHost, latestGuest);
        return;
      }

      setCurrentIndex(nextIdx);
      setSelectedOption(null);
      setEliminatedOptions([]);
      setOpponentStatus(null);
      setTimeLeft(QUESTION_SECONDS);

      if (room?.id) {
        await supabase.from("pvp_rooms").update({ current_index: nextIdx }).eq("id", room.id);
      }
    },
    [finishGame, questions.length, room?.id, supabase]
  );

  // 2. Stable Realtime Presence + Broadcast (runs ONCE per room/role)
  useEffect(() => {
    if (!code || !room?.id) return;

    setConnectionState("connecting");
    const presenceKey = `${role}-${Math.random().toString(36).slice(2, 8)}`;

    const channel = supabase.channel(`pvp-room-${code}`, {
      config: { presence: { key: presenceKey } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<PresencePlayer>();
        const list: PresencePlayer[] = [];
        Object.values(state).forEach((entries) => { (entries as PresencePlayer[]).forEach((entry) => list.push(entry)); });
        setPresencePlayers(list);
      })
      .on("broadcast", { event: "duel" }, ({ payload }: { payload: BroadcastPayload }) => {
        const msg = payload as BroadcastPayload;

        if (msg.type === "START_GAME") {
          rewardedQuestionsRef.current.clear();
          hintedQuestionsRef.current.clear();
          answeredQuestionsRef.current.clear();
          setSessionGemsEarned(0);
          setCorrectCount(0);
          setAnsweredCount(0);
          setCurrentIndex(msg.currentIndex);
          setSelectedOption(null);
          setEliminatedOptions([]);
          setOpponentStatus(null);
          setTimeLeft(QUESTION_SECONDS);
          setStatus("playing");
        } else if (msg.type === "SUBMIT_ANSWER") {
          setHostScore(msg.hostScore);
          setGuestScore(msg.guestScore);
          if (msg.role !== role && msg.questionIndex === currentIndexRef.current) {
            setOpponentStatus(msg.isCorrect ? "Answered (+1)" : "Missed");
          }
        } else if (msg.type === "NEXT_QUESTION") {
          if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
          setCurrentIndex(msg.currentIndex);
          setSelectedOption(null);
          setEliminatedOptions([]);
          setOpponentStatus(null);
          setTimeLeft(QUESTION_SECONDS);
        } else if (msg.type === "FINISH_GAME") {
          if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
          setHostScore(msg.hostScore);
          setGuestScore(msg.guestScore);
          setStatus("finished");
        }
      })
      .subscribe(async (subStatus: string) => {
        if (subStatus === "SUBSCRIBED") {
          setConnectionState("live");
          await channel.track({
            nickname: nicknameRef.current || "Player",
            role,
            gems: walletRef.current.gems,
            credits: walletRef.current.credits,
            ready: true,
          });
        } else if (subStatus === "CHANNEL_ERROR" || subStatus === "TIMED_OUT") {
          setConnectionState("error");
        }
      });

    channelRef.current = channel;

    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      void supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [code, role, room?.id, supabase]);

  // 3. 15-second question timer
  useEffect(() => {
    if (status !== "playing" || !activeQuestion || selectedOption !== null) return;

    if (timeLeft <= 0) {
      answeredQuestionsRef.current.add(currentIndex);
      setAnsweredCount((c) => c + 1);
      if (role === "host") {
        advanceTimerRef.current = setTimeout(() => {
          const nextIdx = currentIndex + 1;
          channelRef.current?.send({
            type: "broadcast",
            event: "duel",
            payload: { type: "NEXT_QUESTION", currentIndex: nextIdx } satisfies BroadcastPayload,
          });
          void moveToNextQuestion(nextIdx, hostScore, guestScore);
        }, 1500);
      }
      return;
    }

    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [activeQuestion, currentIndex, guestScore, hostScore, moveToNextQuestion, role, selectedOption, status, timeLeft]);

  const handleNicknameChange = async (value: string) => {
    setNickname(value);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("quizzer_pvp_nick", value);
    }
    if (channelRef.current && connectionState === "live") {
      await channelRef.current.track({
        nickname: value || "Player",
        role,
        gems: wallet.gems,
        credits: wallet.credits,
        ready: true,
      });
    }
  };

  const handleStartDuel = async (soloPractice = false) => {
    if (!questions.length) return;
    const hasOpponent = presencePlayers.some((p) => p.role !== role);
    if (!soloPractice && !hasOpponent && role === "host") return;

    rewardedQuestionsRef.current.clear();
    hintedQuestionsRef.current.clear();
    answeredQuestionsRef.current.clear();
    setSessionGemsEarned(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setHostScore(0);
    setGuestScore(0);
    setCurrentIndex(0);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setOpponentStatus(null);
    setTimeLeft(QUESTION_SECONDS);
    setStatus("playing");

    if (room?.id) {
      await supabase
        .from("pvp_rooms")
        .update({ status: "playing", current_index: 0, host_score: 0, guest_score: 0 })
        .eq("id", room.id);
    }

    channelRef.current?.send({
      type: "broadcast",
      event: "duel",
      payload: { type: "START_GAME", currentIndex: 0 } satisfies BroadcastPayload,
    });
  };

  const handleUseHint = async () => {
    if (!activeQuestion || selectedOption !== null) return;
    if (hintedQuestionsRef.current.has(currentIndex) || wallet.credits < HINT_COST) return;

    hintedQuestionsRef.current.add(currentIndex);

    const wrongIndices = activeQuestion.options
      .map((_, idx) => idx)
      .filter((idx) => idx !== activeQuestion.answerIndex && !eliminatedOptions.includes(idx));

    const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
    setEliminatedOptions(shuffled.slice(0, 2));

    const nextWallet = { ...wallet, credits: Math.max(0, wallet.credits - HINT_COST) };
    saveWallet(nextWallet);

    if (channelRef.current && connectionState === "live") {
      await channelRef.current.track({
        nickname,
        role,
        gems: nextWallet.gems,
        credits: nextWallet.credits,
        ready: true,
      });
    }
  };

  const handleSelectOption = async (optionIndex: number) => {
    if (!activeQuestion || status !== "playing") return;
    if (selectedOption !== null || answeredQuestionsRef.current.has(currentIndex)) return;
    if (eliminatedOptions.includes(optionIndex)) return;

    answeredQuestionsRef.current.add(currentIndex);
    setSelectedOption(optionIndex);
    setAnsweredCount((c) => c + 1);

    const isCorrect = optionIndex === activeQuestion.answerIndex;
    let nextHostScore = hostScore;
    let nextGuestScore = guestScore;

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      if (role === "host") nextHostScore = hostScore + 1;
      else nextGuestScore = guestScore + 1;

      setHostScore(nextHostScore);
      setGuestScore(nextGuestScore);

      if (!rewardedQuestionsRef.current.has(currentIndex)) {
        rewardedQuestionsRef.current.add(currentIndex);
        const nextWallet = { ...wallet, gems: wallet.gems + GEM_REWARD };
        saveWallet(nextWallet);
        setSessionGemsEarned((g) => g + GEM_REWARD);
        setGemToast(`+${GEM_REWARD} Gems!`);
        setTimeout(() => setGemToast(null), 1600);

        if (channelRef.current && connectionState === "live") {
          await channelRef.current.track({
            nickname,
            role,
            gems: nextWallet.gems,
            credits: nextWallet.credits,
            ready: true,
          });
        }
      }
    }

    if (room?.id) {
      await supabase
        .from("pvp_rooms")
        .update({ host_score: nextHostScore, guest_score: nextGuestScore })
        .eq("id", room.id);
    }

    channelRef.current?.send({
      type: "broadcast",
      event: "duel",
      payload: {
        type: "SUBMIT_ANSWER",
        role,
        optionIndex,
        isCorrect,
        hostScore: nextHostScore,
        guestScore: nextGuestScore,
        questionIndex: currentIndex,
      } satisfies BroadcastPayload,
    });

    if (role === "host") {
      advanceTimerRef.current = setTimeout(() => {
        const nextIdx = currentIndex + 1;
        channelRef.current?.send({
          type: "broadcast",
          event: "duel",
          payload: { type: "NEXT_QUESTION", currentIndex: nextIdx } satisfies BroadcastPayload,
        });
        void moveToNextQuestion(nextIdx, nextHostScore, nextGuestScore);
      }, 1500);
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    await navigator.clipboard.writeText(`${window.location.origin}/pvp/${code}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleCreateNewRoom = async () => {
    if (!questions.length) return;
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let newCode = "";
    for (let i = 0; i < 6; i++) {
      newCode += chars[Math.floor(Math.random() * chars.length)];
    }

    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from("pvp_rooms").insert({
      code: newCode,
      host_id: userData.user?.id ?? null,
      status: "waiting",
      pack_payload: questions,
      host_score: 0,
      guest_score: 0,
      current_index: 0,
    });

    if (!error) {
      router.push(`/pvp/${newCode}`);
    }
  };

  const shellClass = "flex min-h-screen overflow-hidden";
  const mainClass =
    "relative flex min-h-screen flex-1 flex-col overflow-hidden bg-gradient-to-br from-[#f2ecff] via-[#f7f4ff] to-[#ebe2ff] px-6 py-5 md:px-10 md:py-6";

  if (loading) {
    return (
      <div className={shellClass}>
        <AppSidebar activeSection="pvp" pvpHref={`/pvp/${code}`} />
        <main className={mainClass}>
          <PvpWaveDecoration />
          <div className="relative z-10 m-auto rounded-2xl border border-white/80 bg-white/90 px-8 py-6 text-center shadow-lg">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5b21b6]">1V1 PVP DUEL</p>
            <p className="mt-2 text-lg font-semibold text-[#0f1035]">Loading Room #{code}...</p>
          </div>
        </main>
      </div>
    );
  }

  if (errorMsg || !room) {
    return (
      <div className={shellClass}>
        <AppSidebar activeSection="pvp" pvpHref={`/pvp/${code}`} />
        <main className={mainClass}>
          <PvpWaveDecoration />
          <div className="relative z-10 m-auto w-full max-w-md rounded-[28px] border border-white/80 bg-white/95 p-8 text-center shadow-xl">
            <PvpBrainGraphic />
            <h1 className="mt-3 text-2xl font-extrabold text-[#0f1035]">Room Unavailable</h1>
            <p className="mt-3 text-sm text-[#312e81]/80">{errorMsg}</p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#6d28d9] to-[#a21caf] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95"
            >
              Back to Quizzer Brain
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const hostConnected = presencePlayers.some((p) => p.role === "host");
  const guestConnected = presencePlayers.some((p) => p.role === "guest");
  const hostPlayer = presencePlayers.find((p) => p.role === "host");
  const guestPlayer = presencePlayers.find((p) => p.role === "guest");
  const hasHintUsed = hintedQuestionsRef.current.has(currentIndex);
  const canAffordHint = wallet.credits >= HINT_COST;
  const hintDisabled = selectedOption !== null || hasHintUsed || !canAffordHint;

  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const myScore = role === "host" ? hostScore : guestScore;
  const oppScore = role === "host" ? guestScore : hostScore;
  const outcomeLabel =
    myScore > oppScore ? "Victory!" : myScore < oppScore ? "Defeat" : "Draw Match";

  return (
    <div className={shellClass}>
      <AppSidebar activeSection="pvp" pvpHref={`/pvp/${code}`} />
      <main className={mainClass}>
        <PvpWaveDecoration />

        <div className="relative z-10 flex min-h-full flex-col">
          <div className="flex flex-wrap items-center justify-between gap-4 md:flex-nowrap">
            <header className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-gradient-to-r from-[#e5dcff] via-[#efeaff] to-[#f4efff] px-5 py-3 shadow-sm md:flex-nowrap">
              <div className="flex min-w-0 items-center gap-3">
                <svg viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-[#6d28d9]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 4 15 15M4 5l3-1 1 3-3 3-3-1zm15 15 1-3-3-1-3 3 1 3zM19 4l-6 6M5 20l6-6" />
                </svg>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#5b21b6]">1V1 PVP DUEL</div>
                  <div className="truncate text-lg font-extrabold text-[#0f1035]">Room #{room.code}</div>
                </div>
              </div>

              <div className="relative flex shrink-0 flex-wrap items-center justify-end gap-2.5">
                {gemToast && (
                  <span className="absolute -top-8 right-14 rounded-full bg-fuchsia-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                    {gemToast}
                  </span>
                )}
                <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/70 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#3b0764]">
                  <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#7c3aed]" fill="currentColor" aria-hidden="true">
                    <path d="m10 1.8 7.3 6.1L10 18.2 2.7 7.9 10 1.8Zm0 2.5L5.3 8l4.7 6.7L14.7 8 10 4.3Z" />
                  </svg>
                  Gems: {wallet.gems}
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/70 bg-white/80 px-3.5 py-1.5 text-xs font-bold text-[#3b0764]">
                  <svg viewBox="0 0 20 20" className="h-4 w-4 text-[#f59e0b]" fill="currentColor" aria-hidden="true">
                    <path d="m10 1.5 2.5 5.2 5.7.8-4.1 4 .9 5.7-5-2.7-5 2.7.9-5.7-4.1-4 5.7-.8L10 1.5Z" />
                  </svg>
                  Credits: {wallet.credits}
                </div>
              </div>
            </header>

            <Link
              href="/profile"
              aria-label="Open profile and settings"
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4c1d95] text-white shadow-md"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4.5 21a7.5 7.5 0 0 1 15 0z" />
              </svg>
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#f2ecff] bg-[#10b981]" />
            </Link>
          </div>

          <section className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2" aria-label="Duel scoreboard">
            <div className="flex items-center justify-between rounded-2xl border border-[#c4b5fd] bg-gradient-to-r from-[#ece6ff] to-[#e6deff] px-5 py-4 shadow-sm">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-white">
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4.5 21a7.5 7.5 0 0 1 15 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#5b21b6]">Host {role === "host" ? "(You)" : ""}</div>
                  <div className="truncate text-lg font-extrabold text-[#0f1035]">
                    {hostPlayer?.nickname || (role === "host" ? nickname || "Player" : "Player")}
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs font-semibold ${hostConnected ? "text-[#10b981]" : "text-slate-400"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${hostConnected ? "bg-[#10b981]" : "bg-slate-400"}`} />
                    {hostConnected ? "Connected" : "Offline"}
                  </div>
                </div>
              </div>
              <div className="pl-3 text-4xl font-extrabold text-[#4c1d95]">{hostScore}</div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#f0abfc] bg-gradient-to-r from-[#fce7f3]/90 to-[#f5d0fe]/60 px-5 py-4 shadow-sm">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#a21caf] to-[#7e22ce] text-2xl font-extrabold text-white">
                  {guestConnected ? (guestPlayer?.nickname?.slice(0, 1).toUpperCase() || "?") : "?"}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#86198f]">Opponent</div>
                  <div className="truncate text-lg font-extrabold text-[#0f1035]">
                    {guestPlayer?.nickname || "Waiting..."}
                  </div>
                  <div className="text-xs font-medium text-[#9333ea]">
                    {guestConnected ? "Connected" : "Waiting for opponent..."}
                  </div>
                </div>
              </div>
              <div className="pl-3 text-4xl font-extrabold text-[#c026d3]">{guestScore}</div>
            </div>
          </section>

          {status === "waiting" && (
            <section className="relative z-10 mt-6 flex flex-col items-center rounded-[28px] border border-purple-200/80 bg-white/95 px-6 py-10 text-center shadow-[0_20px_50px_-15px_rgba(109,40,217,0.16)] md:px-12">
              <PvpBrainGraphic />
              <div className="mt-2 flex items-center gap-4 text-2xl font-extrabold tracking-wider text-[#2e1065]">
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-violet-400" />
                VS
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-violet-400" />
              </div>
              <h1 className="mt-2 text-3xl font-extrabold text-[#0f1035] md:text-4xl">
                Ready for the <span className="text-[#7e22ce]">Duel?</span>
              </h1>
              <p className="mt-3 text-sm text-[#312e81]/80">
                +5 Gems per correct answer · Spend 20 Credits for a 50/50 hint
              </p>

              <div className="mt-6 flex w-full max-w-xl flex-col items-center justify-center gap-3 sm:flex-row">
                <input
                  value={nickname}
                  onChange={(e) => void handleNicknameChange(e.target.value)}
                  placeholder="Enter your nickname"
                  maxLength={20}
                  className="h-11 w-full rounded-full border border-violet-200 bg-[#faf8ff] px-5 text-sm text-[#0f1035] outline-none transition placeholder:text-violet-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 sm:flex-1"
                />
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="h-11 w-full rounded-full border border-violet-200 bg-white px-5 text-sm font-semibold text-[#5b21b6] transition hover:bg-violet-50 sm:w-auto"
                >
                  {copiedLink ? "Invite Link Copied!" : "Copy Invite Link"}
                </button>
              </div>

              <div className="mt-5 flex w-full flex-wrap justify-center gap-3">
                {role === "host" ? (
                  <>
                    <button
                      type="button"
                      disabled={!guestConnected || questions.length === 0}
                      onClick={() => void handleStartDuel(false)}
                      className="rounded-full bg-gradient-to-r from-[#6d28d9] to-[#9333ea] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {guestConnected ? "Start Duel" : "Waiting for Opponent..."}
                    </button>
                    <button
                      type="button"
                      disabled={questions.length === 0}
                      onClick={() => void handleStartDuel(true)}
                      className="rounded-full border border-violet-200 bg-[#faf8ff] px-6 py-3 text-sm font-semibold text-[#5b21b6] transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Practice Solo
                    </button>
                  </>
                ) : (
                  <div className="rounded-full border border-violet-200 bg-[#faf8ff] px-5 py-3 text-sm font-semibold text-[#5b21b6]">
                    Connected as Guest. Waiting for Host to start the duel...
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#5b21b6]/75">
                <span className={`h-2 w-2 rounded-full ${connectionState === "live" ? "bg-[#10b981]" : connectionState === "error" ? "bg-rose-500" : "animate-pulse bg-amber-400"}`} />
                {connectionState === "live" && "Live · Connected"}
                {connectionState === "connecting" && "Connecting..."}
                {connectionState === "error" && "Realtime error — refresh the page"}
              </div>
            </section>
          )}

          {status === "playing" && activeQuestion && (
            <section className="relative z-10 mt-6 rounded-[28px] border border-purple-200/80 bg-white/95 p-6 shadow-[0_20px_50px_-15px_rgba(109,40,217,0.16)] md:p-8">
              <div className="flex items-center justify-between gap-4 text-sm text-[#5b21b6]">
                <span className="font-bold">Question {currentIndex + 1} of {questions.length}</span>
                {opponentStatus && (
                  <span className="rounded-full bg-fuchsia-50 px-4 py-1 text-xs font-semibold text-fuchsia-800">
                    Opponent: {opponentStatus}
                  </span>
                )}
                <span className="font-extrabold text-[#c026d3]">{timeLeft}s</span>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#e9e3ff]">
                <div className="h-full bg-gradient-to-r from-[#5b21b6] to-[#9333ea] transition-all duration-1000" style={{ width: `${(timeLeft / QUESTION_SECONDS) * 100}%` }} />
              </div>

              <h2 className="mt-6 text-xl font-extrabold leading-snug text-[#0f1035] md:text-2xl">{activeQuestion.question}</h2>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={hintDisabled}
                  title={!canAffordHint ? "Need 20 credits" : "Eliminate two wrong options"}
                  onClick={() => void handleUseHint()}
                  className="rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {!canAffordHint ? "Need 20 credits" : hasHintUsed ? "50/50 Hint Used" : "Hint (50/50) — 20 Credits"}
                </button>
                <span className="text-xs font-semibold text-[#5b21b6]">Correct = +5 Gems</span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activeQuestion.options.map((opt, idx) => {
                  const isEliminated = eliminatedOptions.includes(idx);
                  const isSelected = selectedOption === idx;
                  const isCorrectOpt = idx === activeQuestion.answerIndex;
                  const reveal = selectedOption !== null || timeLeft === 0;

                  let stateClass = "border-[#cbd5e1] bg-white text-[#0f1035] hover:border-[#7c3aed] hover:bg-[#faf8ff]";
                  if (reveal && isCorrectOpt) {
                    stateClass = "border-emerald-400 bg-emerald-50 text-emerald-950";
                  } else if (reveal && isSelected && !isCorrectOpt) {
                    stateClass = "border-rose-400 bg-rose-50 text-rose-950";
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isEliminated || selectedOption !== null || timeLeft === 0}
                      onClick={() => void handleSelectOption(idx)}
                      className={`rounded-2xl border px-5 py-4 text-left text-sm font-semibold transition ${stateClass} ${
                        isEliminated ? "pointer-events-none opacity-30 line-through" : ""
                      }`}
                    >
                      <span className="mr-2 font-bold text-violet-700">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {status === "finished" && (
            <section className="relative z-10 mt-6 rounded-[28px] border border-purple-200/80 bg-white/95 px-6 py-10 text-center shadow-[0_20px_50px_-15px_rgba(109,40,217,0.16)] md:px-12">
              <PvpBrainGraphic />
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[#5b21b6]">Duel Complete</p>
              <h1 className="mt-2 text-3xl font-extrabold text-[#0f1035] md:text-4xl">{outcomeLabel}</h1>

              <div className="mx-auto mt-7 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#c4b5fd] bg-gradient-to-r from-[#ece6ff] to-[#e6deff] p-4">
                  <div className="text-xs font-semibold text-[#5b21b6]">Your Score</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#4c1d95]">{myScore}</div>
                </div>
                <div className="rounded-2xl border border-[#c4b5fd] bg-gradient-to-r from-[#ece6ff] to-[#e6deff] p-4">
                  <div className="text-xs font-semibold text-[#5b21b6]">Accuracy</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#4c1d95]">{accuracy}%</div>
                </div>
                <div className="rounded-2xl border border-[#f0abfc] bg-gradient-to-r from-[#fce7f3]/90 to-[#f5d0fe]/60 p-4">
                  <div className="text-xs font-semibold text-[#86198f]">Gems Earned</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#c026d3]">+{sessionGemsEarned}</div>
                </div>
              </div>

              <p className="mt-5 text-xs text-[#312e81]/80">
                Remaining Wallet: <strong className="text-[#4c1d95]">{wallet.gems} Gems</strong> •{" "}
                <strong className="text-[#4c1d95]">{wallet.credits} Credits</strong>
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleCreateNewRoom()}
                  className="rounded-full bg-gradient-to-r from-[#6d28d9] to-[#9333ea] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-95"
                >
                  Play Again (New Room)
                </button>
                <Link
                  href="/"
                  className="rounded-full border border-violet-200 bg-[#faf8ff] px-6 py-3 text-sm font-semibold text-[#5b21b6] transition hover:bg-violet-100"
                >
                  Back to Quizzer Brain
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
