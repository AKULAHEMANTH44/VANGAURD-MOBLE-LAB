import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Unlock,
} from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { getRankForXp, LEARNING_LEVELS } from '../data/learningPath';
import {
  CurriculumModule,
  LevelChallenge,
  TargetLayer,
  VirtualControlState,
} from '../types/lab';
import VirtualPhoneStage from './VirtualPhoneStage';
import WifiDeauthRogueSimulator from './WifiDeauthRogueSimulator';

interface GuidedAcademyProps {
  completedModuleIds: string[];
  completedChallengeIds: string[];
  totalXp: number;
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  onCompleteModule: (moduleId: string) => void;
  onCompleteChallenge: (challengeId: string) => void;
  onOpenScanner: () => void;
  onOpenSandbox: () => void;
}

type StudyPerspective = 'basic' | 'technical' | 'defense';

export default function GuidedAcademy({
  completedModuleIds,
  completedChallengeIds,
  totalXp,
  selectedModuleId,
  onSelectModule,
  onCompleteModule,
  onCompleteChallenge,
  onOpenScanner,
  onOpenSandbox,
}: GuidedAcademyProps) {
  const [activeLevelNum, setActiveLevelNum] = useState<number>(1);
  const [freeStudyMode, setFreeStudyMode] = useState<boolean>(false);
  const [focusView, setFocusView] = useState<'module' | 'challenge'>('module');
  const [studyPerspective, setStudyPerspective] = useState<StudyPerspective>('basic');
  const [inspectedLayer, setInspectedLayer] = useState<TargetLayer | null>(null);
  const [executedStepIds, setExecutedStepIds] = useState<Record<string, string[]>>({});
  const [patchedModules, setPatchedModules] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [challengeAnswers, setChallengeAnswers] = useState<Record<string, number>>({});
  const [copiedStepId, setCopiedStepId] = useState<string | null>(null);

  const isLevelUnlocked = (levelNumber: number): boolean => {
    if (freeStudyMode || levelNumber === 1) return true;
    const prevLevel = LEARNING_LEVELS.find((l) => l.levelNumber === levelNumber - 1);
    if (!prevLevel) return true;
    const prevDoneModules = prevLevel.moduleIds.filter((id) =>
      completedModuleIds.includes(id)
    ).length;
    const prevChallengeDone = completedChallengeIds.includes(prevLevel.id);
    return prevDoneModules >= 2 || prevChallengeDone;
  };

  useEffect(() => {
    const targetLevel = LEARNING_LEVELS.find((l) =>
      l.moduleIds.includes(selectedModuleId)
    );
    if (targetLevel && targetLevel.levelNumber !== activeLevelNum) {
      if (!isLevelUnlocked(targetLevel.levelNumber)) {
        setFreeStudyMode(true);
      }
      setActiveLevelNum(targetLevel.levelNumber);
      setFocusView('module');
    }
    setInspectedLayer(null);
  }, [selectedModuleId]);

  const activeLevel: LevelChallenge = useMemo(
    () => LEARNING_LEVELS.find((l) => l.levelNumber === activeLevelNum) ?? LEARNING_LEVELS[0],
    [activeLevelNum]
  );

  const levelModules = useMemo(
    () => CURRICULUM_MODULES.filter((m) => activeLevel.moduleIds.includes(m.id)),
    [activeLevel]
  );

  const activeModule: CurriculumModule = useMemo(() => {
    const found = CURRICULUM_MODULES.find((m) => m.id === selectedModuleId);
    if (found && activeLevel.moduleIds.includes(found.id)) return found;
    return levelModules[0] ?? CURRICULUM_MODULES[0];
  }, [selectedModuleId, activeLevel, levelModules]);

  const moduleStepsRun = executedStepIds[activeModule.id] ?? [];
  const isPatched = Boolean(patchedModules[activeModule.id]);
  const selectedQuizIdx = quizAnswers[activeModule.id];
  const quizPassed = selectedQuizIdx === activeModule.quiz.correctIndex;
  const isCompleted = completedModuleIds.includes(activeModule.id);

  const selectedChallengeIdx = challengeAnswers[activeLevel.id];
  const challengePassed =
    selectedChallengeIdx === activeLevel.correctIndex ||
    completedChallengeIds.includes(activeLevel.id);

  const rankTitle = getRankForXp(totalXp);

  const handleSelectLevel = (levelNumber: number) => {
    if (!isLevelUnlocked(levelNumber)) return;
    setActiveLevelNum(levelNumber);
    const targetLevel = LEARNING_LEVELS.find((l) => l.levelNumber === levelNumber);
    if (targetLevel && targetLevel.moduleIds[0]) {
      onSelectModule(targetLevel.moduleIds[0]);
      setFocusView('module');
    }
  };

  const runStep = (stepId: string) => {
    setExecutedStepIds((prev) => {
      const current = prev[activeModule.id] ?? [];
      if (current.includes(stepId)) return prev;
      return { ...prev, [activeModule.id]: [...current, stepId] };
    });
  };

  const runAllSteps = () => {
    setExecutedStepIds((prev) => ({
      ...prev,
      [activeModule.id]: activeModule.steps.map((s) => s.id),
    }));
  };

  const copyStepCommand = (stepId: string, command: string) => {
    try {
      void navigator.clipboard?.writeText(command);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
    setCopiedStepId(stepId);
    window.setTimeout(() => {
      setCopiedStepId((curr) => (curr === stepId ? null : curr));
    }, 1500);
  };

  const applyDefensePatch = () => {
    setPatchedModules((prev) => ({ ...prev, [activeModule.id]: true }));
  };

  const resetModule = () => {
    setExecutedStepIds((prev) => ({ ...prev, [activeModule.id]: [] }));
    setPatchedModules((prev) => ({ ...prev, [activeModule.id]: false }));
    setQuizAnswers((prev) => {
      const next = { ...prev };
      delete next[activeModule.id];
      return next;
    });
  };

  const handleSelectQuizOption = (idx: number) => {
    setQuizAnswers((prev) => ({ ...prev, [activeModule.id]: idx }));
    if (idx === activeModule.quiz.correctIndex) {
      onCompleteModule(activeModule.id);
    }
  };

  const handleSelectChallengeOption = (idx: number) => {
    setChallengeAnswers((prev) => ({ ...prev, [activeLevel.id]: idx }));
    if (idx === activeLevel.correctIndex) {
      onCompleteChallenge(activeLevel.id);
    }
  };

  const virtualControls: VirtualControlState[] = useMemo(() => {
    return [
      {
        id: `${activeModule.id}-primary`,
        layer: activeModule.targetLayer,
        label: activeModule.title,
        vulnerableDetail: activeModule.steps[1]?.impactSummary ?? activeModule.summary,
        hardenedDetail: activeModule.defenseExplanation,
        hardened: isPatched || isCompleted,
      },
      {
        id: `${activeModule.id}-storage`,
        layer: activeModule.targetLayer === 'storage' ? 'hardware' : 'storage',
        label: 'Keystore & Encrypted Storage',
        vulnerableDetail: 'Hardware-backed keystore isolated',
        hardenedDetail: 'AES-256-GCM hardware keystore active',
        hardened: true,
      },
      {
        id: `${activeModule.id}-hardware`,
        layer: activeModule.targetLayer === 'hardware' ? 'os' : 'hardware',
        label: 'Verified Boot & Silicon Enclave',
        vulnerableDetail: 'Verified Boot enforcing',
        hardenedDetail: 'Silicon enclave attestation & Verified Boot active',
        hardened: true,
      },
    ];
  }, [activeModule, isPatched, isCompleted]);

  const latestExecutedStep = useMemo(() => {
    if (moduleStepsRun.length === 0) return null;
    const lastId = moduleStepsRun[moduleStepsRun.length - 1];
    return activeModule.steps.find((s) => s.id === lastId) ?? null;
  }, [activeModule, moduleStepsRun]);

  const currentIdxInLevel = levelModules.findIndex((m) => m.id === activeModule.id);
  const nextModuleInLevel =
    currentIdxInLevel >= 0 && currentIdxInLevel < levelModules.length - 1
      ? levelModules[currentIdxInLevel + 1]
      : null;

  return (
    <section id="curriculum" className="space-y-8">
      {/* Gamified Header & Rank Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Gamified Learning Path · {rankTitle} ·{' '}
            <span className="font-mono tabular-nums">{totalXp} XP</span>
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Progressive Levels &amp; Security Challenges
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Study concepts from basic plain-English fundamentals up to advanced technical mechanics
            across four progressive levels, complete capstone challenges, and practice ethical
            defense.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => setFreeStudyMode((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {freeStudyMode ? (
              <>
                <Unlock className="h-3.5 w-3.5 text-sky-400" />
                Free Study: On
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Guided Progression
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenScanner}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open Scanner
          </button>
        </div>
      </div>

      {/* 4-Stage Progressive Level Map */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {LEARNING_LEVELS.map((lvl) => {
          const unlocked = isLevelUnlocked(lvl.levelNumber);
          const active = activeLevelNum === lvl.levelNumber;
          const modulesDone = lvl.moduleIds.filter((id) =>
            completedModuleIds.includes(id)
          ).length;
          const challengeDone = completedChallengeIds.includes(lvl.id);

          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!unlocked}
              onClick={() => handleSelectLevel(lvl.levelNumber)}
              className={`text-left rounded-xl border p-4 transition-colors ${
                !unlocked
                  ? 'border-slate-800/60 bg-[#0B1120] opacity-60 cursor-not-allowed'
                  : active
                  ? 'border-sky-500/80 bg-[#162032] cursor-pointer'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-700 cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-sky-400">
                  Level {lvl.levelNumber} · {lvl.tier}
                </span>
                {!unlocked ? (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    Locked
                  </span>
                ) : challengeDone && modulesDone === lvl.moduleIds.length ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mastered
                  </span>
                ) : (
                  <span className="font-mono tabular-nums text-slate-400">
                    {modulesDone}/{lvl.moduleIds.length} labs
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-100">{lvl.rankTitle}</p>
              <p className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
                +{lvl.moduleXp} XP / lab · +{lvl.xpReward} XP challenge
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-4 space-y-3">
          <div className="px-1">
            <p className="text-xs font-medium text-slate-400">
              Level {activeLevel.levelNumber} Track · {activeLevel.tier} Tier
            </p>
          </div>

          {levelModules.map((mod) => {
            const selected = focusView === 'module' && mod.id === activeModule.id;
            const done = completedModuleIds.includes(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onSelectModule(mod.id);
                  setFocusView('module');
                }}
                className={`w-full text-left rounded-lg border px-4 py-3.5 transition-colors cursor-pointer ${
                  selected
                    ? 'border-sky-500/70 bg-[#162032]'
                    : 'border-slate-800/90 bg-[#111827] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>
                    {mod.category} ·{' '}
                    <span className="font-mono tabular-nums">+{activeLevel.moduleXp} XP</span>
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-100">
                  {mod.numberLabel} {mod.title}
                </p>
              </button>
            );
          })}

          {/* Level Capstone Challenge Node */}
          <button
            type="button"
            onClick={() => setFocusView('challenge')}
            className={`w-full text-left rounded-lg border px-4 py-4 transition-colors cursor-pointer ${
              focusView === 'challenge'
                ? 'border-amber-500/70 bg-amber-950/20'
                : 'border-slate-800 bg-[#111827] hover:border-amber-500/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-amber-400 inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" />
                Level {activeLevel.levelNumber} Capstone Challenge
              </span>
              {completedChallengeIds.includes(activeLevel.id) ? (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Cleared
                </span>
              ) : (
                <span className="font-mono tabular-nums text-slate-400">
                  +{activeLevel.xpReward} XP
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm font-semibold text-slate-100">{activeLevel.title}</p>
            <p className="mt-1 text-xs text-slate-400">
              Solve the multi-clue triage scenario to unlock the next level
            </p>
          </button>
        </div>

        {/* Right Workbench */}
        <div className="xl:col-span-8 space-y-6">
          {focusView === 'challenge' ? (
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
                <div>
                  <p className="text-xs font-medium text-amber-400">
                    Level {activeLevel.levelNumber} Capstone · +{activeLevel.xpReward} XP Reward
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-100">
                    {activeLevel.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    {activeLevel.scenarioBrief}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setFocusView('module')}
                  className="rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Back to Labs
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2">
                <p className="text-xs font-medium text-slate-400">Simulated Diagnostic Evidence</p>
                <div className="font-mono text-xs text-amber-300 space-y-1.5">
                  {activeLevel.evidenceLines.map((line, i) => (
                    <p key={i}>• {line}</p>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-100">{activeLevel.question}</p>
                <div className="space-y-2.5">
                  {activeLevel.options.map((opt, idx) => {
                    const chosen = selectedChallengeIdx === idx;
                    const correct = idx === activeLevel.correctIndex;
                    let style = 'border-slate-800 bg-[#0B1120] hover:border-slate-700';
                    if (chosen && correct) {
                      style = 'border-emerald-500/60 bg-emerald-950/30 text-emerald-100';
                    } else if (chosen && !correct) {
                      style = 'border-rose-500/60 bg-rose-950/30 text-rose-100';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectChallengeOption(idx)}
                        className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors cursor-pointer ${style}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {(selectedChallengeIdx !== undefined || challengePassed) && (
                  <div
                    className={`rounded-lg border p-4 text-xs leading-relaxed ${
                      challengePassed
                        ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                        : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                    }`}
                  >
                    {challengePassed
                      ? activeLevel.debrief
                      : 'Review the evidence lines above and try another remediation strategy.'}
                  </div>
                )}

                {challengePassed && activeLevel.levelNumber < LEARNING_LEVELS.length && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => handleSelectLevel(activeLevel.levelNumber + 1)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
                    >
                      Advance to Level {activeLevel.levelNumber + 1}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <VirtualPhoneStage
                deviceName={`Sandbox Target · ${activeModule.title}`}
                osLabel={activeModule.owaspRef}
                wifiLabel={
                  activeModule.tier === 'Small'
                    ? 'Cafe_Free_Guest (Open)'
                    : 'Studio_Lab_5G (TLS Audit)'
                }
                mockIp="10.0.42.18"
                activeLayer={inspectedLayer ?? activeModule.targetLayer}
                onSelectLayer={setInspectedLayer}
                controls={virtualControls}
                diagramType={activeModule.visualDiagramType}
                simulatedAlert={
                  !isPatched && latestExecutedStep ? latestExecutedStep.impactSummary : null
                }
                isPatched={isPatched || isCompleted}
              />

              {/* Interactive Step-by-Step Lab Deck */}
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-800/80">
                  <div className="max-w-xl">
                    <p className="text-xs text-slate-400">
                      Level {activeLevel.levelNumber} · {activeModule.tier} ·{' '}
                      {activeModule.category} · {activeModule.owaspRef}
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-slate-100">
                      {activeModule.numberLabel} {activeModule.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      {activeModule.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={runAllSteps}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-950/25 px-3 py-2 text-xs font-medium text-sky-200 hover:bg-sky-950/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 text-sky-400" />
                      Run All Steps
                    </button>
                    <button
                      type="button"
                      onClick={resetModule}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Lab
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSandbox}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      Open Sandbox
                    </button>
                  </div>
                </div>

                {/* Multi-Level Study Lens Switcher */}
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-200">
                      <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                      Study Explanation Lens (Basic to Advanced)
                    </span>
                    <div className="flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#111827] p-1">
                      {[
                        { id: 'basic' as const, label: 'Basic Concept' },
                        { id: 'technical' as const, label: 'Attacker & Protocol' },
                        { id: 'defense' as const, label: 'Ethical Defense' },
                      ].map((lens) => (
                        <button
                          key={lens.id}
                          type="button"
                          onClick={() => setStudyPerspective(lens.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                            studyPerspective === lens.id
                              ? 'bg-sky-600 text-white'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          {lens.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {studyPerspective === 'basic' &&
                      `Plain-English Overview: ${activeModule.summary} Focus on "${activeModule.targetLayer}" layer safety first before diving into raw commands below.`}
                    {studyPerspective === 'technical' &&
                      `Technical Protocol Analysis (${activeModule.owaspRef}): Attackers probe the "${activeModule.targetLayer}" surface using commands like "${activeModule.steps[1]?.command ?? activeModule.steps[0]?.command}" to test whether weak validation or cleartext exposure exists.`}
                    {studyPerspective === 'defense' &&
                      `Ethical Hacker Hardening Standard: ${activeModule.defenseExplanation} Verify the patch with "${activeModule.defenseCommand}".`}
                  </p>
                </div>

                {[
                  'open-wifi-sniffing',
                  'mitm-captive-portal',
                  'wifi-privacy-blocking',
                  'wpa3-pmf-deauth-blocking',
                  'wids-nac-zero-trust-wifi',
                  'wifi-deauth-rogue-ap-sim',
                ].includes(activeModule.id) && (
                  <WifiDeauthRogueSimulator
                    key={activeModule.id}
                    deviceName={activeModule.title}
                    initialSsid={
                      activeModule.tier === 'Small'
                        ? 'Cafe_Free_Guest'
                        : 'Corp_Vanguard_5G'
                    }
                    initialHardened={isPatched || isCompleted}
                    onSyncHardened={(hardened) => {
                      if (hardened) applyDefensePatch();
                    }}
                  />
                )}

                {/* Part 1: Simulation Steps */}
                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-400">
                    Part 1 — Simulated Attack &amp; Inspection Steps
                  </p>
                  {activeModule.steps.map((step, index) => {
                    const executed = moduleStepsRun.includes(step.id);
                    return (
                      <div
                        key={step.id}
                        className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-slate-100">
                              Step {index + 1}: {step.label}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">{step.explanation}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => runStep(step.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              executed
                                ? 'border border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                                : 'bg-sky-600 text-white hover:bg-sky-500'
                            }`}
                          >
                            {executed ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Step Executed
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5" />
                                Run Step
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800/90 bg-[#070B14] px-3 py-2 font-mono text-xs text-sky-300 overflow-x-auto">
                          <span>$ {step.command}</span>
                          <button
                            type="button"
                            onClick={() => copyStepCommand(step.id, step.command)}
                            aria-label={`Copy command ${step.command}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-[#111827] px-2 py-0.5 text-[11px] font-sans text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
                          >
                            {copiedStepId === step.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>

                        {executed && (
                          <div className="rounded-md border border-slate-800/80 bg-[#111827] p-3 font-mono text-xs text-slate-300 space-y-1">
                            {step.terminalOutput.map((line, lineIdx) => (
                              <p key={lineIdx} className="leading-relaxed">
                                {line}
                              </p>
                            ))}
                            <p className="pt-1.5 text-amber-300 font-sans font-medium">
                              Takeaway: {step.impactSummary}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Part 2: Apply Defensive Patch */}
                <div className="pt-2 border-t border-slate-800/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Part 2 — Defensive Hardening Fix
                      </p>
                      <h4 className="mt-1 text-base font-semibold text-slate-100">
                        {activeModule.defenseTitle}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={applyDefensePatch}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isPatched
                          ? 'border border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {isPatched ? 'Patch Applied' : 'Apply Patch'}
                    </button>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeModule.defenseExplanation}
                  </p>

                  {isPatched && (
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3.5 font-mono text-xs text-emerald-300 space-y-1">
                      <p className="text-slate-400">$ {activeModule.defenseCommand}</p>
                      {activeModule.defenseOutput.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* Part 3: Quick Verification Check */}
                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  <p className="text-xs font-medium text-slate-400">
                    Part 3 — Quick Knowledge Check (+{activeLevel.moduleXp} XP)
                  </p>
                  <p className="text-sm font-semibold text-slate-100">
                    {activeModule.quiz.prompt}
                  </p>

                  <div className="space-y-2">
                    {activeModule.quiz.options.map((option, idx) => {
                      const chosen = selectedQuizIdx === idx;
                      const correct = idx === activeModule.quiz.correctIndex;
                      let borderStyle = 'border-slate-800 bg-[#0B1120] hover:border-slate-700';
                      if (chosen && correct) {
                        borderStyle = 'border-emerald-500/60 bg-emerald-950/30 text-emerald-100';
                      } else if (chosen && !correct) {
                        borderStyle = 'border-rose-500/60 bg-rose-950/30 text-rose-100';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectQuizOption(idx)}
                          className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors cursor-pointer ${borderStyle}`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>

                  {selectedQuizIdx !== undefined && (
                    <div
                      className={`rounded-lg border p-3.5 text-xs leading-relaxed ${
                        quizPassed
                          ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                          : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                      }`}
                    >
                      <span className="font-semibold">
                        {quizPassed ? 'Correct — XP Awarded: ' : 'Not quite: '}
                      </span>
                      {activeModule.quiz.explanation}
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    {nextModuleInLevel ? (
                      <button
                        type="button"
                        onClick={() => onSelectModule(nextModuleInLevel.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Next Lesson: {nextModuleInLevel.title}
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setFocusView('challenge')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-medium text-white hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Start Level {activeLevel.levelNumber} Challenge
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
