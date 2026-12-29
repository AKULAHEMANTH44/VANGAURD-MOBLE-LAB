import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  Flag,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { BENCHMARK_LEADERBOARD, CTF_CHALLENGES } from '../data/ctfChallenges';
import { CtfChallenge, CtfLeaderboardEntry, DifficultyTier } from '../types/lab';
import { sanitizePlainInput } from '../utils/security';

interface CtfArenaProps {
  solvedCtfIds: string[];
  onSolveCtf: (challengeId: string) => void;
  ctfCallsign: string;
  onChangeCallsign: (name: string) => void;
  customCtfs?: CtfChallenge[];
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CtfArena({
  solvedCtfIds,
  onSolveCtf,
  ctfCallsign,
  onChangeCallsign,
  customCtfs = [],
}: CtfArenaProps) {
  const allChallenges = useMemo(
    () => [...CTF_CHALLENGES, ...customCtfs],
    [customCtfs]
  );
  const [selectedId, setSelectedId] = useState<string>(CTF_CHALLENGES[0].id);
  const [timedMode, setTimedMode] = useState<boolean>(false);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [flagInput, setFlagInput] = useState<string>('');
  const [ctfSearch, setCtfSearch] = useState<string>('');
  const [ctfTierFilter, setCtfTierFilter] = useState<'All' | DifficultyTier>('All');
  const [ctfStatusFilter, setCtfStatusFilter] = useState<'all' | 'open' | 'solved'>('all');
  const [ctfExportNote, setCtfExportNote] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!timedMode || !timerRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timedMode, timerRunning]);

  const activeChallenge: CtfChallenge = useMemo(
    () => allChallenges.find((c) => c.id === selectedId) ?? allChallenges[0],
    [allChallenges, selectedId]
  );

  const isSolved = solvedCtfIds.includes(activeChallenge.id);
  const hintsShownCount = revealedHints[activeChallenge.id] ?? 0;

  const userCtfPoints = useMemo(() => {
    return allChallenges
      .filter((c) => solvedCtfIds.includes(c.id))
      .reduce((sum, c) => sum + c.points, 0);
  }, [allChallenges, solvedCtfIds]);

  const leaderboard: CtfLeaderboardEntry[] = useMemo(() => {
    const rankLabel =
      solvedCtfIds.length >= 5
        ? 'Master Responder'
        : solvedCtfIds.length >= 3
        ? 'CTF Specialist'
        : solvedCtfIds.length >= 1
        ? 'Active Challenger'
        : 'New Operator';

    const userRow: CtfLeaderboardEntry = {
      id: 'current-user',
      callsign: ctfCallsign.trim() || 'You (Local Operator)',
      points: userCtfPoints,
      solvedCount: solvedCtfIds.length,
      rankLabel,
      isCurrentUser: true,
    };

    return [...BENCHMARK_LEADERBOARD, userRow].sort((a, b) => b.points - a.points);
  }, [ctfCallsign, userCtfPoints, solvedCtfIds.length]);

  const filteredChallenges = useMemo(() => {
    const q = ctfSearch.trim().toLowerCase();
    return allChallenges.filter((ch) => {
      const isChSolved = solvedCtfIds.includes(ch.id);
      if (ctfTierFilter !== 'All' && ch.tier !== ctfTierFilter) return false;
      if (ctfStatusFilter === 'solved' && !isChSolved) return false;
      if (ctfStatusFilter === 'open' && isChSolved) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.code.toLowerCase().includes(q) ||
        ch.layer.toLowerCase().includes(q) ||
        ch.mitreRef.toLowerCase().includes(q) ||
        ch.owaspRef.toLowerCase().includes(q)
      );
    });
  }, [allChallenges, ctfSearch, ctfTierFilter, ctfStatusFilter, solvedCtfIds]);

  const exportCtfSummary = () => {
    const summary = {
      generatedAt: new Date().toISOString(),
      executionMode: '100% Local Vanguard CTF Arena Summary',
      callsign: ctfCallsign.trim() || 'Vanguard Operator',
      totalPoints: userCtfPoints,
      solvedCount: solvedCtfIds.length,
      totalChallenges: allChallenges.length,
      timedElapsedSeconds: timedMode ? elapsedSeconds : null,
      solvedMissions: allChallenges
        .filter((c) => solvedCtfIds.includes(c.id))
        .map((c) => ({
          code: c.code,
          title: c.title,
          points: c.points,
          mitreRef: c.mitreRef,
          owaspRef: c.owaspRef,
        })),
      standings: leaderboard,
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanguard-ctf-summary-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setCtfExportNote('Exported local CTF standings & mission summary JSON.');
  };

  const handleSelectChallenge = (id: string) => {
    setSelectedId(id);
    setFlagInput('');
    setFeedback(null);
  };

  const revealNextHint = () => {
    setRevealedHints((prev) => {
      const curr = prev[activeChallenge.id] ?? 0;
      if (curr >= activeChallenge.hints.length) return prev;
      return { ...prev, [activeChallenge.id]: curr + 1 };
    });
  };

  const handleSubmitFlag = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizePlainInput(flagInput, 120).trim();
    if (!cleaned) return;

    if (cleaned.toLowerCase() === activeChallenge.flag.toLowerCase()) {
      onSolveCtf(activeChallenge.id);
      setTimerRunning(false);
      setFeedback({
        kind: 'success',
        text: `Flag accepted! +${activeChallenge.points} CTF pts recorded locally.`,
      });
    } else {
      setFeedback({
        kind: 'error',
        text: 'Flag mismatch. Inspect the artifacts carefully or reveal a progressive hint.',
      });
    }
  };

  return (
    <section id="ctf" className="space-y-8">
      {/* Header + Timed / Self-Paced Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Ethical Hacking CTF Arena · Red vs. Blue Capstone Scenarios
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Capture Flags, Inspect Artifacts &amp; Map MITRE ATT&amp;CK
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Solve progressive mobile CTF missions from beginner HTTP packet captures to full
            7-layer breach containment—timed or self-paced, with progressive hints and local
            leaderboard scoring.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1">
            <button
              type="button"
              onClick={() => {
                setTimedMode(false);
                setTimerRunning(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                !timedMode ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Self-Paced
            </button>
            <button
              type="button"
              onClick={() => {
                setTimedMode(true);
                setTimerRunning(true);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                timedMode ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Timed Mode
            </button>
          </div>

          {timedMode && (
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <span className="font-mono tabular-nums text-slate-100">
                {formatDuration(elapsedSeconds)}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="text-slate-300 hover:text-white cursor-pointer"
                aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
              >
                {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setElapsedSeconds(0)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={exportCtfSummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export Summary
          </button>
        </div>
      </div>

      {ctfExportNote && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{ctfExportNote}</span>
        </div>
      )}

      {/* Main Split: Challenge Selector + Active Mission & Debrief */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Progressive CTF Missions + Filter + Local Leaderboard */}
        <div className="xl:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 space-y-2.5">
            <div className="relative">
              <label htmlFor="ctf-mission-search" className="sr-only">
                Search CTF missions by title, layer, or MITRE ID
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                id="ctf-mission-search"
                type="text"
                value={ctfSearch}
                onChange={(e) => setCtfSearch(sanitizePlainInput(e.target.value, 60))}
                placeholder="Search missions, MITRE, or layers..."
                className="w-full rounded-lg border border-slate-800 bg-[#0B1120] pl-8 pr-8 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              {ctfSearch && (
                <button
                  type="button"
                  onClick={() => setCtfSearch('')}
                  aria-label="Clear CTF search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Filter CTF missions by difficulty tier"
                value={ctfTierFilter}
                onChange={(e) => setCtfTierFilter(e.target.value as 'All' | DifficultyTier)}
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
              >
                <option value="All">All Tiers</option>
                <option value="Small">Small</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Elevated">Elevated</option>
                <option value="High">High</option>
              </select>

              <select
                aria-label="Filter CTF missions by status"
                value={ctfStatusFilter}
                onChange={(e) =>
                  setCtfStatusFilter(e.target.value as 'all' | 'open' | 'solved')
                }
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B1120] px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
              >
                <option value="all">All ({allChallenges.length})</option>
                <option value="open">Unsolved</option>
                <option value="solved">Solved ({solvedCtfIds.length})</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredChallenges.length === 0 ? (
              <div className="rounded-lg border border-slate-800 bg-[#111827] p-5 text-center space-y-2.5">
                <p className="text-xs font-medium text-slate-200">
                  No CTF missions match your filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCtfSearch('');
                    setCtfTierFilter('All');
                    setCtfStatusFilter('all');
                  }}
                  className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredChallenges.map((ch) => {
                const selected = ch.id === activeChallenge.id;
                const solved = solvedCtfIds.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChallenge(ch.id)}
                    className={`w-full text-left rounded-lg border p-4 transition-colors cursor-pointer ${
                      selected
                        ? 'border-sky-500/80 bg-[#162032]'
                        : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-sky-400">
                        {ch.code} · {ch.tier} · {ch.points} pts{ch.isCustom ? ' · Custom' : ''}
                      </span>
                      {solved ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Solved
                        </span>
                      ) : (
                        <span className="text-slate-400">{ch.modeTag}</span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-100">{ch.title}</p>
                  </button>
                );
              })
            )}
          </div>

          {/* Local Persistent Leaderboard */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                Local CTF Standings
              </h3>
              <span className="text-xs font-mono tabular-nums text-sky-300">
                {userCtfPoints} pts
              </span>
            </div>

            <div>
              <label
                htmlFor="ctf-callsign"
                className="block text-[11px] font-medium text-slate-400 mb-1"
              >
                Your Operator Callsign
              </label>
              <input
                id="ctf-callsign"
                type="text"
                value={ctfCallsign}
                onChange={(e) => onChangeCallsign(sanitizePlainInput(e.target.value, 32))}
                placeholder="Operator callsign..."
                className="w-full rounded-md border border-slate-800 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
              {leaderboard.map((row, idx) => (
                <div
                  key={row.id}
                  className={`py-2.5 flex items-center justify-between gap-2 text-xs ${
                    row.isCurrentUser ? 'text-sky-300 font-semibold' : 'text-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-mono tabular-nums text-slate-500 mr-2">#{idx + 1}</span>
                    <span className="truncate">{row.callsign}</span>
                  </div>
                  <span className="font-mono tabular-nums shrink-0">
                    {row.points} pts · {row.solvedCount}/{allChallenges.length}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Active Challenge Artifacts, Flag Validation & MITRE Debrief */}
        <div className="xl:col-span-8 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
            <div className="max-w-xl">
              <p className="text-xs text-slate-400">
                {activeChallenge.code} · {activeChallenge.tier} · {activeChallenge.modeTag} ·{' '}
                <span className="capitalize">{activeChallenge.layer}</span> layer
              </p>
              <h3 className="mt-1 text-xl font-semibold text-slate-100">
                {activeChallenge.title}
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {activeChallenge.brief}
              </p>
            </div>

            <div className="text-right shrink-0">
              <p className="font-mono tabular-nums text-base font-semibold text-amber-400">
                {activeChallenge.points} pts
              </p>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                Est. {activeChallenge.recommendedMinutes} min
              </p>
            </div>
          </div>

          {/* Forensic Artifacts */}
          <div className="space-y-3">
            {activeChallenge.artifacts.map((art, i) => (
              <div key={i} className="space-y-1.5">
                <p className="text-xs font-medium text-slate-400">{art.label}</p>
                <pre className="rounded-lg border border-slate-800 bg-[#070B14] p-4 font-mono text-xs text-amber-300 leading-relaxed whitespace-pre-wrap break-all">
                  {art.content}
                </pre>
              </div>
            ))}
          </div>

          {/* Progressive Hints */}
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200">
                <HelpCircle className="h-3.5 w-3.5 text-sky-400" />
                Progressive Hints ({hintsShownCount}/{activeChallenge.hints.length})
              </span>
              {hintsShownCount < activeChallenge.hints.length && (
                <button
                  type="button"
                  onClick={revealNextHint}
                  className="rounded-md border border-slate-700 bg-[#111827] px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
                >
                  Reveal Hint {hintsShownCount + 1}
                </button>
              )}
            </div>

            {hintsShownCount > 0 && (
              <div className="space-y-2 pt-1">
                {activeChallenge.hints.slice(0, hintsShownCount).map((hint, idx) => (
                  <p key={idx} className="text-xs text-slate-300 leading-relaxed">
                    <span className="font-mono text-sky-400 mr-1.5">Hint {idx + 1}:</span>
                    {hint}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Flag Submission Form */}
          <form onSubmit={handleSubmitFlag} className="space-y-3">
            <label
              htmlFor="ctf-flag-input"
              className="block text-xs font-medium text-slate-300"
            >
              Submit Captured Flag (Format: VANGUARD&#123;...&#125;)
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Flag className="h-4 w-4 text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="ctf-flag-input"
                  type="text"
                  value={flagInput}
                  onChange={(e) => setFlagInput(sanitizePlainInput(e.target.value, 120))}
                  placeholder="VANGUARD{enter_flag_here}"
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] pl-10 pr-4 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Verify Flag
              </button>
            </div>

            {feedback && (
              <div
                className={`rounded-lg border p-3.5 text-xs ${
                  feedback.kind === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </form>

          {/* Post-Challenge Debrief (MITRE ATT&CK Mobile & OWASP MASVS) */}
          {isSolved && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/15 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
                  <Award className="h-4 w-4" />
                  Mission Debrief · Framework Mapping
                </span>
                <span className="text-xs font-mono text-emerald-400">
                  <ShieldCheck className="inline h-3.5 w-3.5 mr-1" />
                  Completed
                </span>
              </div>
              <p className="text-xs text-slate-300">
                {activeChallenge.mitreRef} · {activeChallenge.owaspRef}
              </p>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {activeChallenge.debriefSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-emerald-400 shrink-0">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
