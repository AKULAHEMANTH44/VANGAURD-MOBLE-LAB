import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Download, Lock, RotateCcw, ShieldCheck } from 'lucide-react';
import { CTF_CHALLENGES } from '../data/ctfChallenges';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { getRankForXp, LEARNING_LEVELS } from '../data/learningPath';
import { ACHIEVEMENTS } from '../data/toolkitData';
import { TargetLayer } from '../types/lab';

const LAYER_LABELS: { id: TargetLayer; label: string }[] = [
  { id: 'network', label: 'Network' },
  { id: 'app', label: 'App Sandbox' },
  { id: 'storage', label: 'Storage' },
  { id: 'auth', label: 'Identity' },
  { id: 'bridge', label: 'Debug Bridge' },
  { id: 'os', label: 'OS Runtime' },
  { id: 'hardware', label: 'Hardware' },
];

interface ProgressOverviewProps {
  completedModuleIds: string[];
  completedChallengeIds: string[];
  unlockedAchievementIds: string[];
  solvedCtfIds?: string[];
  totalCtfCount?: number;
  wonWarGameCount?: number;
  totalWarGameCount?: number;
  mitigatedCveCount?: number;
  totalCveCount?: number;
  isolatedCount?: number;
  threatModelHardened?: boolean;
  totalXp: number;
  onJumpToLayer?: (layer: TargetLayer) => void;
  onResetProgress: () => void;
}

export default function ProgressOverview({
  completedModuleIds,
  completedChallengeIds,
  unlockedAchievementIds,
  solvedCtfIds = [],
  totalCtfCount = CTF_CHALLENGES.length,
  wonWarGameCount = 0,
  totalWarGameCount = 4,
  mitigatedCveCount = 0,
  totalCveCount = 9,
  isolatedCount = 0,
  threatModelHardened = false,
  totalXp,
  onJumpToLayer,
  onResetProgress,
}: ProgressOverviewProps) {
  const totalLabs = CURRICULUM_MODULES.length;
  const completedCount = completedModuleIds.length;
  const rankTitle = getRankForXp(totalXp);
  const [exportNote, setExportNote] = useState<string | null>(null);

  const layerMastery = useMemo(() => {
    return LAYER_LABELS.map((layer) => {
      const mods = CURRICULUM_MODULES.filter((m) => m.targetLayer === layer.id);
      const done = mods.filter((m) => completedModuleIds.includes(m.id)).length;
      return {
        ...layer,
        done,
        total: mods.length,
        verified: mods.length > 0 && done === mods.length,
      };
    });
  }, [completedModuleIds]);

  const exportReadinessTranscript = () => {
    const transcript = {
      generatedAt: new Date().toISOString(),
      executionMode: '100% Local Vanguard Lab Readiness Transcript',
      rankTitle,
      totalXp,
      labsCompleted: `${completedCount}/${totalLabs}`,
      capstonesCleared: `${completedChallengeIds.length}/${LEARNING_LEVELS.length}`,
      ctfFlagsCaptured: `${solvedCtfIds.length}/${totalCtfCount}`,
      warGamesDefended: `${wonWarGameCount}/${totalWarGameCount}`,
      cvesMitigated: `${mitigatedCveCount}/${totalCveCount}`,
      socHostsContained: isolatedCount,
      threatModelHardened,
      sevenLayerMastery: layerMastery,
      unlockedAchievements: ACHIEVEMENTS.filter((a) =>
        unlockedAchievementIds.includes(a.id)
      ).map((a) => a.title),
    };
    const blob = new Blob([JSON.stringify(transcript, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanguard-readiness-transcript-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNote('Exported local ethical hacking readiness transcript JSON.');
  };

  return (
    <section id="progress" className="space-y-8 pt-8 border-t border-slate-800/80">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sky-400">
            Learning Progress · {rankTitle}
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-100">
            Level Mastery, Challenges &amp; Milestones
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-mono tabular-nums text-sky-300">{totalXp} XP</span>
          <span className="text-sm font-mono tabular-nums text-slate-200">
            {completedCount}/{totalLabs} labs · {completedChallengeIds.length}/{LEARNING_LEVELS.length} capstones · {solvedCtfIds.length}/{totalCtfCount} CTF · {wonWarGameCount}/{totalWarGameCount} war games · {mitigatedCveCount}/{totalCveCount} CVEs
          </span>
          <button
            type="button"
            onClick={exportReadinessTranscript}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export Transcript
          </button>
          {(completedCount > 0 ||
            completedChallengeIds.length > 0 ||
            unlockedAchievementIds.length > 0 ||
            solvedCtfIds.length > 0 ||
            wonWarGameCount > 0 ||
            mitigatedCveCount > 0) && (
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Progress
            </button>
          )}
        </div>
      </div>

      {exportNote && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{exportNote}</span>
        </div>
      )}

      {/* 4-Level Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {LEARNING_LEVELS.map((lvl) => {
          const doneInTier = lvl.moduleIds.filter((id) =>
            completedModuleIds.includes(id)
          ).length;
          const challengeCleared = completedChallengeIds.includes(lvl.id);
          const pct = Math.round((doneInTier / lvl.moduleIds.length) * 100);

          return (
            <div
              key={lvl.id}
              className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-100">
                  Level {lvl.levelNumber} · {lvl.tier}
                </p>
                {doneInTier === lvl.moduleIds.length && challengeCleared && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                )}
              </div>

              <div className="flex items-baseline justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>
                  {doneInTier} / {lvl.moduleIds.length} labs
                </span>
                <span>{pct}%</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-sky-500 transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${pct / 100})` }}
                />
              </div>

              <div className="pt-1 flex items-center justify-between text-xs">
                <span className="text-slate-400 inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-amber-400" />
                  Capstone
                </span>
                <span
                  className={
                    challengeCleared ? 'text-emerald-400 font-medium' : 'text-slate-500'
                  }
                >
                  {challengeCleared ? 'Cleared' : 'Pending'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 7-Layer Defense Mastery Matrix */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-slate-400">
            7-Layer Security Coverage (Click Any Layer to Study)
          </p>
          <span
            className={`text-xs font-medium ${
              threatModelHardened ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            Architecture Blueprint: {threatModelHardened ? 'Zero-Trust Verified' : 'In Progress'}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {layerMastery.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => onJumpToLayer?.(layer.id)}
              className={`text-left rounded-xl border p-3.5 space-y-1.5 transition-colors cursor-pointer ${
                layer.verified
                  ? 'border-emerald-500/40 bg-emerald-950/15 hover:border-emerald-400/70'
                  : 'border-slate-800 bg-[#111827] hover:border-sky-500/60'
              }`}
            >
              <div className="flex items-center justify-between gap-1 text-xs">
                <span className="font-mono text-sky-400 truncate">{layer.id}</span>
                {layer.verified && (
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                )}
              </div>
              <p className="text-xs font-semibold text-slate-100 truncate">{layer.label}</p>
              <p className="text-[11px] font-mono tabular-nums text-slate-400">
                {layer.done}/{layer.total} labs
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Achievement Milestones */}
      <div className="space-y-3">
        <p className="text-xs font-medium text-slate-400">
          Skill Milestones ({unlockedAchievementIds.length} / {ACHIEVEMENTS.length} unlocked)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  unlocked
                    ? 'border-emerald-500/40 bg-emerald-950/15'
                    : 'border-slate-800 bg-[#111827]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono tabular-nums text-sky-400">+{ach.xpBonus} XP</span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Earned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Lock className="h-3.5 w-3.5" />
                      Locked
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-slate-100">{ach.title}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
