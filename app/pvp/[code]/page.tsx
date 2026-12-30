"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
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
  currentIndexRef.current = currentIndex;
  nicknameRef.current = nickname;
  walletRef.current = wallet;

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

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0f0a1e] text-white flex items-center justify-center p-6">
        <div className="rounded-2xl border border-violet-500/30 bg-[#1b1035]/80 px-8 py-6 text-center">
          <p className="text-sm uppercase tracking-widest text-violet-300">Quizzer Brain</p>
          <p className="mt-2 text-lg font-semibold">Loading Arena #{code}...</p>
        </div>
      </main>
    );
  }

  if (errorMsg || !room) {
    return (
      <main className="min-h-screen bg-[#0f0a1e] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-fuchsia-500/30 bg-[#1b1035]/90 p-6 text-center space-y-4">
          <img src="/brain-mascot.png" alt="Quizzer Brain Mascot" className="w-20 h-20 mx-auto object-contain" />
          <h1 className="text-xl font-bold">Room Unavailable</h1>
          <p className="text-sm text-violet-200/80">{errorMsg}</p>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl bg-violet-600 hover:bg-violet-500 px-5 py-2.5 text-sm font-semibold transition"
          >
            Back to Quizzer Brain
          </Link>
        </div>
      </main>
    );
  }

  const hostConnected = presencePlayers.some((p) => p.role === "host");
  const guestConnected = presencePlayers.some((p) => p.role === "guest");
  const hasHintUsed = hintedQuestionsRef.current.has(currentIndex);
  const canAffordHint = wallet.credits >= HINT_COST;
  const hintDisabled = selectedOption !== null || hasHintUsed || !canAffordHint;

  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const myScore = role === "host" ? hostScore : guestScore;
  const oppScore = role === "host" ? guestScore : hostScore;
  const outcomeLabel =
    myScore > oppScore ? "Victory!" : myScore < oppScore ? "Defeat" : "Draw Match";

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#2a1458_0%,#0f0a1e_60%)] text-white p-4 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/25 bg-[#1b1035]/80 backdrop-blur-md px-5 py-4">
          <div className="flex items-center gap-3">
            <img src="/brain-mascot.png" alt="Mascot" className="w-10 h-10 object-contain" />
            <div>
              <div className="text-xs uppercase tracking-wider text-violet-300">1v1 PvP Duel</div>
              <div className="font-bold text-lg">Room #{room.code}</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 relative">
            {gemToast && (
              <span className="absolute -top-8 right-14 rounded-full bg-fuchsia-500 px-3 py-0.5 text-xs font-bold text-white animate-bounce">
                {gemToast}
              </span>
            )}
            <div className="rounded-xl border border-fuchsia-400/35 bg-fuchsia-950/50 px-3 py-1.5 text-xs font-semibold">
              Gems: <span className="text-fuchsia-300">{wallet.gems}</span>
            </div>
            <div className="rounded-xl border border-violet-400/35 bg-violet-950/60 px-3 py-1.5 text-xs font-semibold">
              Credits: <span className="text-violet-200">{wallet.credits}</span>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-violet-500/30 bg-[#1b1035]/75 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-violet-300">Host {role === "host" ? "(You)" : ""}</div>
              <div className="font-semibold truncate">
                {presencePlayers.find((p) => p.role === "host")?.nickname || "Host"}
              </div>
              <div className="text-[11px] text-emerald-300">
                {hostConnected ? "Connected" : "Offline"}
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white">{hostScore}</div>
          </div>

          <div className="rounded-2xl border border-fuchsia-500/30 bg-[#1b1035]/75 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-fuchsia-300">Opponent {role === "guest" ? "(You)" : ""}</div>
              <div className="font-semibold truncate">
                {presencePlayers.find((p) => p.role === "guest")?.nickname || "Waiting..."}
              </div>
              <div className="text-[11px] text-violet-300">
                {guestConnected ? "Connected" : "Waiting for opponent..."}
              </div>
            </div>
            <div className="text-3xl font-extrabold text-fuchsia-300">{guestScore}</div>
          </div>
        </section>

        {status === "waiting" && (
          <section className="rounded-3xl border border-violet-400/30 bg-[#1b1035]/85 p-6 sm:p-8 space-y-6 text-center">
            <img src="/brain-mascot.png" alt="Quizzer Brain" className="w-24 h-24 mx-auto object-contain" />
            <div className="space-y-1">
              <h1 className="text-2xl font-extrabold">Ready for the Duel?</h1>
              <p className="text-sm text-violet-200/80">
                +5 Gems per correct answer • Spend 20 Credits for a 50/50 hint
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              <input
                value={nickname}
                onChange={(e) => void handleNicknameChange(e.target.value)}
                placeholder="Enter your nickname"
                maxLength={20}
                className="w-full sm:w-64 rounded-xl border border-violet-400/30 bg-[#0f0a1e] px-4 py-2.5 text-sm outline-none focus:border-fuchsia-400"
              />
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="w-full sm:w-auto rounded-xl border border-violet-400/40 bg-violet-900/50 hover:bg-violet-800/60 px-4 py-2.5 text-sm font-semibold transition"
              >
                {copiedLink ? "Invite Link Copied!" : "Copy Invite Link"}
              </button>
            </div>

            <div className="flex flex-wrap gap-3 justify-center pt-2">
              {role === "host" ? (
                <>
                  <button
                    type="button"
                    disabled={!guestConnected || questions.length === 0}
                    onClick={() => void handleStartDuel(false)}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:opacity-95 disabled:opacity-40 px-6 py-3 text-sm font-bold transition"
                  >
                    {guestConnected ? "Start Duel" : "Waiting for Opponent..."}
                  </button>
                  <button
                    type="button"
                    disabled={questions.length === 0}
                    onClick={() => void handleStartDuel(true)}
                    className="rounded-xl border border-violet-400/30 bg-white/5 hover:bg-white/10 px-4 py-3 text-sm font-semibold transition"
                  >
                    Practice Solo
                  </button>
                </>
              ) : (
                <div className="rounded-xl border border-violet-400/25 bg-white/5 px-5 py-3 text-sm text-violet-200">
                  Connected as Guest. Waiting for Host to start the duel...
                </div>
              )}
            </div>

            <div className="text-xs pt-2 text-violet-300/80">
              {connectionState === "live" && "● Live • Connected"}
              {connectionState === "connecting" && "● Connecting..."}
              {connectionState === "error" && "● Realtime error — refresh the page"}
            </div>
          </section>
        )}

        {status === "playing" && activeQuestion && (
          <section className="rounded-3xl border border-violet-400/30 bg-[#1b1035]/90 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between text-xs text-violet-200">
              <span>
                Question {currentIndex + 1} / {questions.length}
              </span>
              {opponentStatus && (
                <span className="rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 px-3 py-0.5 text-fuchsia-200">
                  Opponent: {opponentStatus}
                </span>
              )}
              <span className="font-bold text-fuchsia-300">{timeLeft}s</span>
            </div>

            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-1000"
                style={{ width: `${(timeLeft / QUESTION_SECONDS) * 100}%` }}
              />
            </div>

            <h2 className="text-xl font-bold leading-snug">{activeQuestion.question}</h2>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={hintDisabled}
                title={!canAffordHint ? "Need 20 credits" : "Eliminate two wrong options"}
                onClick={() => void handleUseHint()}
                className="rounded-xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 px-4 py-2 text-xs font-bold text-amber-200 transition"
              >
                {!canAffordHint
                  ? "Need 20 credits"
                  : hasHintUsed
                  ? "50/50 Hint Used"
                  : "Hint (50/50) — 20 Credits"}
              </button>
              <span className="text-xs text-violet-300">Correct = +5 Gems</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQuestion.options.map((opt, idx) => {
                const isEliminated = eliminatedOptions.includes(idx);
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === activeQuestion.answerIndex;
                const reveal = selectedOption !== null || timeLeft === 0;

                let stateClass = "border-violet-400/25 bg-[#0f0a1e]/80 hover:border-fuchsia-400/60";
                if (reveal && isCorrectOpt) {
                  stateClass = "border-emerald-400 bg-emerald-950/60 text-emerald-200";
                } else if (reveal && isSelected && !isCorrectOpt) {
                  stateClass = "border-rose-400 bg-rose-950/60 text-rose-200";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isEliminated || selectedOption !== null || timeLeft === 0}
                    onClick={() => void handleSelectOption(idx)}
                    className={`rounded-2xl border p-4 text-left text-sm font-medium transition ${stateClass} ${
                      isEliminated ? "opacity-30 pointer-events-none line-through" : ""
                    }`}
                  >
                    <span className="mr-2 font-bold text-violet-300">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {status === "finished" && (
          <section className="rounded-3xl border border-fuchsia-400/35 bg-[#1b1035]/90 p-6 sm:p-8 text-center space-y-6">
            <img src="/brain-mascot.png" alt="Winner Mascot" className="w-24 h-24 mx-auto object-contain" />
            <div>
              <p className="text-xs uppercase tracking-widest text-fuchsia-300">Duel Complete</p>
              <h1 className="text-3xl font-extrabold mt-1">{outcomeLabel}</h1>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-violet-400/25 bg-[#0f0a1e]/80 p-4">
                <div className="text-xs text-violet-300">Your Score</div>
                <div className="text-2xl font-bold mt-1">{myScore}</div>
              </div>
              <div className="rounded-2xl border border-violet-400/25 bg-[#0f0a1e]/80 p-4">
                <div className="text-xs text-violet-300">Accuracy</div>
                <div className="text-2xl font-bold mt-1">{accuracy}%</div>
              </div>
              <div className="rounded-2xl border border-fuchsia-400/25 bg-[#0f0a1e]/80 p-4">
                <div className="text-xs text-fuchsia-300">Gems Earned</div>
                <div className="text-2xl font-bold text-fuchsia-300 mt-1">+{sessionGemsEarned}</div>
              </div>
            </div>

            <p className="text-xs text-violet-200/80">
              Remaining Wallet: <strong className="text-white">{wallet.gems} Gems</strong> •{" "}
              <strong className="text-white">{wallet.credits} Credits</strong>
            </p>

            <div className="flex flex-wrap gap-3 justify-center">
              <button
                type="button"
                onClick={() => void handleCreateNewRoom()}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold transition"
              >
                Play Again (New Room)
              </button>
              <Link
                href="/"
                className="rounded-xl border border-violet-400/35 bg-white/5 hover:bg-white/10 px-6 py-3 text-sm font-semibold transition"
              >
                Back to Quizzer Brain
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
