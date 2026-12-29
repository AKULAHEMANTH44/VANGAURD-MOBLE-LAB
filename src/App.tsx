import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Cpu,
  Flag,
  FolderPlus,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Swords,
  Terminal,
  Wrench,
  Layers,
  LayoutGrid,
} from 'lucide-react';
import BlueTeamSoc from './components/BlueTeamSoc';
import CtfArena from './components/CtfArena';
import CyberLibrary from './components/CyberLibrary';
import CyberToolkit from './components/CyberToolkit';
import DefenseGuide from './components/DefenseGuide';
import GuidedAcademy from './components/GuidedAcademy';
import HackerSandbox from './components/HackerSandbox';
import PerspectiveNotesGuide from './components/PerspectiveNotesGuide';
import ProgressOverview from './components/ProgressOverview';
import ScenarioStudio from './components/ScenarioStudio';
import ThreatModelingStudio from './components/ThreatModelingStudio';
import VulnerabilityScanner from './components/VulnerabilityScanner';
import WarGameArena from './components/WarGameArena';
import { CTF_CHALLENGES } from './data/ctfChallenges';
import { CURRICULUM_MODULES } from './data/curriculum';
import { LEARNING_LEVELS } from './data/learningPath';
import { INITIAL_PERSISTENCE_ARTIFACTS, SOC_INCIDENT_DEVICES } from './data/socData';
import { THREAT_ADVISORIES } from './data/threatIntelData';
import { ACHIEVEMENTS } from './data/toolkitData';
import { WARGAME_ADVERSARIES } from './data/warGameData';
import {
  CustomScenarioBundle,
  CtfChallenge,
  SandboxPhoneProfile,
  TargetLayer,
  WorkspaceMode,
} from './types/lab';
import { loadValidatedStringArray, sanitizePlainInput, saveStringArray } from './utils/security';

const STORAGE_MODULES_KEY = 'vanguard_lab_completed_modules_v1';
const STORAGE_CHALLENGES_KEY = 'vanguard_lab_completed_challenges_v1';
const STORAGE_ACHIEVEMENTS_KEY = 'vanguard_lab_achievements_v1';
const STORAGE_ISOLATED_KEY = 'vanguard_lab_isolated_devices_v1';
const STORAGE_QUARANTINED_KEY = 'vanguard_lab_quarantined_artifacts_v1';
const STORAGE_MITIGATED_CVES_KEY = 'vanguard_lab_mitigated_cves_v1';
const STORAGE_CTF_SOLVED_KEY = 'vanguard_lab_ctf_solved_v1';
const STORAGE_CTF_CALLSIGN_KEY = 'vanguard_lab_ctf_callsign_v1';
const STORAGE_CUSTOM_DEVICES_KEY = 'vanguard_lab_custom_devices_v1';
const STORAGE_CUSTOM_CTFS_KEY = 'vanguard_lab_custom_ctfs_v1';
const STORAGE_WARGAME_WINS_KEY = 'vanguard_lab_wargame_wins_v1';
const STORAGE_THREAT_MODEL_HARDENED_KEY = 'vanguard_lab_threat_model_hardened_v1';

const VALID_MODULE_IDS = new Set(CURRICULUM_MODULES.map((m) => m.id));
const VALID_CHALLENGE_IDS = new Set(LEARNING_LEVELS.map((l) => l.id));
const VALID_ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((a) => a.id));
const VALID_SOC_DEVICE_IDS = new Set(SOC_INCIDENT_DEVICES.map((d) => d.id));
const VALID_ARTIFACT_IDS = new Set(INITIAL_PERSISTENCE_ARTIFACTS.map((a) => a.id));
const VALID_ADVISORY_IDS = new Set(THREAT_ADVISORIES.map((a) => a.id));
const VALID_WARGAME_IDS = new Set(WARGAME_ADVERSARIES.map((w) => w.id));

function loadStoredCallsign(): string {
  try {
    const raw = window.localStorage.getItem(STORAGE_CTF_CALLSIGN_KEY);
    if (!raw) return 'Vanguard Operator';
    const cleaned = sanitizePlainInput(raw, 32).trim();
    return cleaned || 'Vanguard Operator';
  } catch {
    return 'Vanguard Operator';
  }
}

function loadCustomArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]).slice(0, 20) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('academy');
  const [viewPerspectiveMode, setViewPerspectiveMode] = useState<'focused' | 'all'>('focused');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(CURRICULUM_MODULES[0].id);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [customDevices, setCustomDevices] = useState<SandboxPhoneProfile[]>(() =>
    loadCustomArray<SandboxPhoneProfile>(STORAGE_CUSTOM_DEVICES_KEY)
  );
  const [customCtfs, setCustomCtfs] = useState<CtfChallenge[]>(() =>
    loadCustomArray<CtfChallenge>(STORAGE_CUSTOM_CTFS_KEY)
  );

  const validCtfIdSet = useMemo(
    () =>
      new Set([
        ...CTF_CHALLENGES.map((c) => c.id),
        ...customCtfs.map((c) => c.id),
      ]),
    [customCtfs]
  );

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_MODULES_KEY, VALID_MODULE_IDS)
  );

  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_CHALLENGES_KEY, VALID_CHALLENGE_IDS)
  );

  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_ACHIEVEMENTS_KEY, VALID_ACHIEVEMENT_IDS)
  );

  const [isolatedDeviceIds, setIsolatedDeviceIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_ISOLATED_KEY, VALID_SOC_DEVICE_IDS)
  );

  const [quarantinedArtifactIds, setQuarantinedArtifactIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_QUARANTINED_KEY, VALID_ARTIFACT_IDS)
  );

  const [mitigatedAdvisoryIds, setMitigatedAdvisoryIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_MITIGATED_CVES_KEY, VALID_ADVISORY_IDS)
  );

  const [solvedCtfIds, setSolvedCtfIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_CTF_SOLVED_KEY, validCtfIdSet)
  );

  const [wonWarGameIds, setWonWarGameIds] = useState<string[]>(() =>
    loadValidatedStringArray(STORAGE_WARGAME_WINS_KEY, VALID_WARGAME_IDS)
  );

  const [threatModelHardened, setThreatModelHardened] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_THREAT_MODEL_HARDENED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [sandboxTargetDeviceId, setSandboxTargetDeviceId] = useState<string | null>(null);
  const [sandboxTargetLayer, setSandboxTargetLayer] = useState<TargetLayer | null>(null);

  const [toolkitActiveTab, setToolkitActiveTab] = useState<
    'packets' | 'wifi-defense' | 'hsm' | 'frida' | 'wifi-timer'
  >('packets');

  const [ctfCallsign, setCtfCallsign] = useState<string>(() => loadStoredCallsign());

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_CUSTOM_DEVICES_KEY,
        JSON.stringify(customDevices)
      );
    } catch {
      // Ignore storage failures safely
    }
  }, [customDevices]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_CTFS_KEY, JSON.stringify(customCtfs));
    } catch {
      // Ignore storage failures safely
    }
  }, [customCtfs]);

  useEffect(() => {
    saveStringArray(STORAGE_MODULES_KEY, completedModuleIds);
  }, [completedModuleIds]);

  useEffect(() => {
    saveStringArray(STORAGE_CHALLENGES_KEY, completedChallengeIds);
  }, [completedChallengeIds]);

  useEffect(() => {
    saveStringArray(STORAGE_ACHIEVEMENTS_KEY, unlockedAchievementIds);
  }, [unlockedAchievementIds]);

  useEffect(() => {
    saveStringArray(STORAGE_ISOLATED_KEY, isolatedDeviceIds);
  }, [isolatedDeviceIds]);

  useEffect(() => {
    saveStringArray(STORAGE_QUARANTINED_KEY, quarantinedArtifactIds);
  }, [quarantinedArtifactIds]);

  useEffect(() => {
    saveStringArray(STORAGE_MITIGATED_CVES_KEY, mitigatedAdvisoryIds);
  }, [mitigatedAdvisoryIds]);

  useEffect(() => {
    saveStringArray(STORAGE_CTF_SOLVED_KEY, solvedCtfIds);
  }, [solvedCtfIds]);

  useEffect(() => {
    saveStringArray(STORAGE_WARGAME_WINS_KEY, wonWarGameIds);
  }, [wonWarGameIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_THREAT_MODEL_HARDENED_KEY,
        threatModelHardened ? 'true' : 'false'
      );
    } catch {
      // Ignore storage failures safely
    }
  }, [threatModelHardened]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CTF_CALLSIGN_KEY, ctfCallsign);
    } catch {
      // Ignore storage failures safely
    }
  }, [ctfCallsign]);

  const unlockAchievement = (achievementId: string) => {
    setUnlockedAchievementIds((prev) =>
      prev.includes(achievementId) ? prev : [...prev, achievementId]
    );
  };

  const totalXp = useMemo(() => {
    let xp = 0;
    for (const lvl of LEARNING_LEVELS) {
      const doneMods = lvl.moduleIds.filter((id) => completedModuleIds.includes(id)).length;
      xp += doneMods * lvl.moduleXp;
      if (completedChallengeIds.includes(lvl.id)) {
        xp += lvl.xpReward;
      }
    }
    for (const ctf of [...CTF_CHALLENGES, ...customCtfs]) {
      if (solvedCtfIds.includes(ctf.id)) {
        xp += ctf.points;
      }
    }
    for (const ach of ACHIEVEMENTS) {
      if (unlockedAchievementIds.includes(ach.id)) {
        xp += ach.xpBonus;
      }
    }
    return xp;
  }, [
    completedModuleIds,
    completedChallengeIds,
    unlockedAchievementIds,
    solvedCtfIds,
    customCtfs,
  ]);

  const handleCompleteModule = (moduleId: string) => {
    setCompletedModuleIds((prev) => (prev.includes(moduleId) ? prev : [...prev, moduleId]));
    unlockAchievement('ach-first-lab');
  };

  const handleCompleteChallenge = (challengeId: string) => {
    setCompletedChallengeIds((prev) => {
      const next = prev.includes(challengeId) ? prev : [...prev, challengeId];
      if (challengeId === 'level-1-foundations') {
        unlockAchievement('ach-level-1');
      }
      if (LEARNING_LEVELS.every((l) => next.includes(l.id))) {
        unlockAchievement('ach-zero-trust');
      }
      return next;
    });
  };

  const handleToggleIsolateDevice = (deviceId: string) => {
    setIsolatedDeviceIds((prev) =>
      prev.includes(deviceId) ? prev.filter((id) => id !== deviceId) : [...prev, deviceId]
    );
  };

  const handleQuarantineArtifact = (artifactId: string) => {
    setQuarantinedArtifactIds((prev) => (prev.includes(artifactId) ? prev : [...prev, artifactId]));
  };

  const handleToggleMitigateAdvisory = (advisoryId: string) => {
    setMitigatedAdvisoryIds((prev) =>
      prev.includes(advisoryId) ? prev.filter((id) => id !== advisoryId) : [...prev, advisoryId]
    );
  };

  const handleSolveCtf = (ctfId: string) => {
    setSolvedCtfIds((prev) => {
      const next = prev.includes(ctfId) ? prev : [...prev, ctfId];
      if (next.length >= 3) {
        unlockAchievement('ach-ctf-champion');
      }
      return next;
    });
  };

  const handleAddCustomDevice = (device: SandboxPhoneProfile) => {
    setCustomDevices((prev) => [...prev.slice(-11), device]);
  };

  const handleDeleteCustomDevice = (deviceId: string) => {
    setCustomDevices((prev) => prev.filter((d) => d.id !== deviceId));
  };

  const handleAddCustomCtf = (ctf: CtfChallenge) => {
    setCustomCtfs((prev) => [...prev.slice(-11), ctf]);
  };

  const handleDeleteCustomCtf = (ctfId: string) => {
    setCustomCtfs((prev) => prev.filter((c) => c.id !== ctfId));
  };

  const handleImportScenarioBundle = (bundle: CustomScenarioBundle) => {
    if (bundle.devices.length > 0) {
      setCustomDevices((prev) => [...prev, ...bundle.devices].slice(-12));
    }
    if (bundle.ctfChallenges.length > 0) {
      setCustomCtfs((prev) => [...prev, ...bundle.ctfChallenges].slice(-12));
    }
  };

  const handleRecordWarGameWin = (adversaryId: string) => {
    setWonWarGameIds((prev) => (prev.includes(adversaryId) ? prev : [...prev, adversaryId]));
  };

  const handleResetProgress = () => {
    setCompletedModuleIds([]);
    setCompletedChallengeIds([]);
    setUnlockedAchievementIds([]);
    setIsolatedDeviceIds([]);
    setQuarantinedArtifactIds([]);
    setMitigatedAdvisoryIds([]);
    setSolvedCtfIds([]);
    setWonWarGameIds([]);
    setThreatModelHardened(false);
  };

  const selectPerspective = (mode: WorkspaceMode) => {
    setWorkspaceMode(mode);
    setViewPerspectiveMode('focused');
    requestAnimationFrame(() => {
      const el = document.getElementById('perspective-stage');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const scrollToSection = (sectionId: string, mode?: WorkspaceMode) => {
    if (mode) {
      setWorkspaceMode(mode);
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const jumpToLayerModule = (layer: TargetLayer) => {
    const match =
      CURRICULUM_MODULES.find(
        (m) => m.targetLayer === layer && !completedModuleIds.includes(m.id)
      ) ?? CURRICULUM_MODULES.find((m) => m.targetLayer === layer);
    if (match) {
      setSelectedModuleId(match.id);
    }
    scrollToSection('workbench', 'academy');
  };

  const probeLayerInSandbox = (layer: TargetLayer) => {
    setSandboxTargetLayer(layer);
    scrollToSection('workbench', 'sandbox');
  };

  const deployThreatModelToSandbox = (profile: SandboxPhoneProfile) => {
    setCustomDevices((prev) => [...prev.slice(-11), profile]);
    setSandboxTargetDeviceId(profile.id);
    setSandboxTargetLayer('network');
    scrollToSection('workbench', 'sandbox');
  };

  const handleOpenToolkitFromLibrary = (
    tab: 'packets' | 'wifi-defense' | 'hsm' | 'frida' | 'wifi-timer'
  ) => {
    setToolkitActiveTab(tab);
    scrollToSection('workbench', 'toolkit');
  };

  const workspaceSubtitle =
    workspaceMode === 'academy'
      ? 'Learning Path — Progressive 4-level curriculum with XP & capstone challenges'
      : workspaceMode === 'scanner'
      ? 'Vulnerability Scanner — Step-by-step device flaw analyzer, depth modes & report export'
      : workspaceMode === 'toolkit'
      ? 'Cyber Toolkit — Packet dissector, URL forensics, manifest auditor, Web Crypto & CVE intel'
      : workspaceMode === 'sandbox'
      ? 'Hacker Sandbox — Multi-step attack chain playbooks & interactive mobile shell'
      : workspaceMode === 'soc'
      ? 'Blue-Team SOC Center — Live device telemetry, host isolation, quarantine & attack timelines'
      : workspaceMode === 'ctf'
      ? 'Ethical Hacking CTF Arena — Timed & self-paced Red vs. Blue flag missions & leaderboard'
      : workspaceMode === 'wargame'
      ? 'Purple-Team War Games — Adaptive Red-Team state machine vs. Blue-Team 7-layer defenses'
      : workspaceMode === 'threatmodel'
      ? 'Threat Modeling Studio — Interactive trust-boundary builder with STRIDE & OWASP MASVS risk matrix'
      : workspaceMode === 'studio'
      ? 'Scenario Studio — Author custom virtual handsets, CTF missions & shareable local JSON bundles'
      : 'Cyber Library & Sources — MITRE ATT&CK Mobile, OWASP MASVS, Wi-Fi breakdown mechanics & Frida scripts';

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B1120]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            Vanguard Lab
          </a>

          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
            aria-label="Primary navigation"
          >
            <button
              type="button"
              onClick={() => selectPerspective('academy')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'academy' ? 'text-sky-400 font-semibold underline underline-offset-4' : ''
              }`}
            >
              Learning Path
            </button>
            <button
              type="button"
              onClick={() => selectPerspective('library')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'library' ? 'text-sky-400 font-semibold underline underline-offset-4' : ''
              }`}
            >
              Cyber Library
            </button>
            <button
              type="button"
              onClick={() => selectPerspective('soc')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'soc' ? 'text-sky-400 font-semibold underline underline-offset-4' : ''
              }`}
            >
              SOC Center
            </button>
            <button
              type="button"
              onClick={() => selectPerspective('wargame')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'wargame' ? 'text-sky-400 font-semibold underline underline-offset-4' : ''
              }`}
            >
              War Games
            </button>
            <button
              type="button"
              onClick={() => selectPerspective('threatmodel')}
              className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                workspaceMode === 'threatmodel' ? 'text-sky-400 font-semibold underline underline-offset-4' : ''
              }`}
            >
              Threat Model
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                selectPerspective(workspaceMode === 'sandbox' ? 'academy' : 'sandbox')
              }
              className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {workspaceMode === 'sandbox' ? 'Learning Path' : 'Open Sandbox'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1240px] px-6 py-10 sm:py-12 space-y-14">
        {/* Hero Split Section - Active in Full Overview Mode */}
        {viewPerspectiveMode === 'all' && (
          <section className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <p className="text-xs font-medium text-sky-400">
                  100% Local Cybersecurity Simulator · Zero External API Keys
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15] text-slate-100">
                  Learn Mobile Hacking Concepts &amp; Defense From Small to High
                </h1>
                <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                  Master mobile cybersecurity locally in your browser: advance through gamified
                  levels, run a 4-stage vulnerability scanner, inspect CVE intel, contain breaches in
                  Blue-Team SOC, and capture flags in the CTF Arena.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => selectPerspective('academy')}
                    className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Learning Path
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('scanner')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ScanSearch className="h-4 w-4 text-sky-400" />
                    Scanner
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('soc')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldAlert className="h-4 w-4 text-sky-400" />
                    SOC Center
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('ctf')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Flag className="h-4 w-4 text-sky-400" />
                    CTF Arena
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('wargame')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Swords className="h-4 w-4 text-sky-400" />
                    War Games
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('threatmodel')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Cpu className="h-4 w-4 text-sky-400" />
                    Threat Model
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('studio')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FolderPlus className="h-4 w-4 text-sky-400" />
                    Scenario Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('toolkit')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Wrench className="h-4 w-4 text-sky-400" />
                    Toolkit
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('sandbox')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Terminal className="h-4 w-4 text-sky-400" />
                    Sandbox
                  </button>
                  <button
                    type="button"
                    onClick={() => selectPerspective('library')}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-500/50 bg-sky-950/30 px-4 py-2.5 text-sm font-medium text-sky-200 hover:border-sky-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-sky-400" />
                    Cyber Library &amp; Sources
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
                  {!heroImgFailed ? (
                    <img
                      src="/src/assets/images/hero_mobile_architecture_1797313682387.jpg"
                      alt="Isometric cross-section diagram of mobile device silicon, OS sandbox, and encrypted cloud transport"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center bg-gradient-to-br from-slate-900 to-slate-950">
                      <ShieldCheck className="h-10 w-10 text-sky-400" />
                      <p className="text-sm font-medium text-slate-200">
                        Layered Mobile Security Architecture
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Column Progressive Tier Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-800 rounded-xl bg-[#111827] divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
              <div className="p-5">
                <p className="text-xs font-mono text-sky-400">Level 1 · Small Tier</p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  Wi-Fi, SMS &amp; Lockscreen
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Spotting open networks, smishing links, and preview leaks.
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs font-mono text-sky-400">Level 2 · Intermediate</p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  Permissions &amp; Storage
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Auditing manifests, cleartext tokens, and deep-link routes.
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs font-mono text-sky-400">Level 3 · Elevated</p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  MitM, Pinning &amp; Bridges
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Testing TLS validation, SPKI pins, and wireless debug ports.
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs font-mono text-sky-400">Level 4 · High Tier</p>
                <p className="mt-1 text-sm font-semibold text-slate-100">
                  Kernel, CVEs &amp; Zero-Trust
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Patch compliance, sideload risks, and hardware attestation.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Workspace Mode Switcher Toolbar */}
        <section id="workbench" className="space-y-6 pt-2">
          {/* Unified Operator Command Readiness Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 rounded-xl border border-slate-800 bg-[#111827] p-3.5 text-xs">
            <button
              type="button"
              onClick={() => scrollToSection('progress')}
              className="text-left rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-slate-400">Operator XP</span>
              <span className="mt-0.5 block font-mono tabular-nums font-semibold text-sky-300">
                {totalXp} XP
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workbench', 'academy')}
              className="text-left rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-slate-400">Academy Labs</span>
              <span className="mt-0.5 block font-mono tabular-nums font-semibold text-slate-100">
                {completedModuleIds.length} / {CURRICULUM_MODULES.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workbench', 'ctf')}
              className="text-left rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-slate-400">CTF Flags</span>
              <span className="mt-0.5 block font-mono tabular-nums font-semibold text-slate-100">
                {solvedCtfIds.length} / {CTF_CHALLENGES.length + customCtfs.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workbench', 'soc')}
              className="text-left rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-slate-400">SOC Containment</span>
              <span className="mt-0.5 block font-mono tabular-nums font-semibold text-emerald-300">
                {isolatedDeviceIds.length} hosts · {quarantinedArtifactIds.length} pkgs
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workbench', 'wargame')}
              className="text-left rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-slate-400">War Games &amp; CVEs</span>
              <span className="mt-0.5 block font-mono tabular-nums font-semibold text-slate-100">
                {wonWarGameIds.length}/{WARGAME_ADVERSARIES.length} · {mitigatedAdvisoryIds.length}/{THREAT_ADVISORIES.length} CVEs
              </span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('workbench', 'threatmodel')}
              className="text-left rounded-lg bg-[#0B1120] border border-slate-800/80 px-3 py-2 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <span className="block text-[11px] text-slate-400">Execution Audit</span>
              <span className="mt-0.5 inline-flex items-center gap-1 font-semibold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                Zero-API Local
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-sky-400 font-semibold uppercase tracking-wider">
                  Cybersecurity Perspective
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-xs text-slate-400">
                  {viewPerspectiveMode === 'focused' ? 'Focused Single-Perspective View' : 'Full Dashboard View'}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-200 mt-1">{workspaceSubtitle}</p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setViewPerspectiveMode('focused')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewPerspectiveMode === 'focused'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  Focused Perspective
                </button>
                <button
                  type="button"
                  onClick={() => setViewPerspectiveMode('all')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewPerspectiveMode === 'all'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Full Dashboard
                </button>
              </div>
            </div>
          </div>

          {/* 10-Perspective Selection Ribbon */}
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-[#111827] p-1.5"
            role="tablist"
            aria-label="Perspective selector ribbon"
          >
            {[
              { id: 'academy' as const, label: 'Learning Path', icon: ShieldCheck },
              { id: 'library' as const, label: 'Cyber Library', icon: BookOpen },
              { id: 'scanner' as const, label: 'Vuln Scanner', icon: ScanSearch },
              { id: 'toolkit' as const, label: 'Cyber Toolkit', icon: Wrench },
              { id: 'sandbox' as const, label: 'Hacker Sandbox', icon: Terminal },
              { id: 'soc' as const, label: 'Blue-Team SOC', icon: ShieldAlert },
              { id: 'ctf' as const, label: 'CTF Arena', icon: Flag },
              { id: 'wargame' as const, label: 'War Games', icon: Swords },
              { id: 'threatmodel' as const, label: 'Threat Model', icon: Cpu },
              { id: 'studio' as const, label: 'Scenario Studio', icon: FolderPlus },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = workspaceMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectPerspective(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-[#0B1120]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Perspective Clarity & Operational Notes Guide */}
          <PerspectiveNotesGuide
            perspective={workspaceMode}
            onNavigateToPerspective={selectPerspective}
          />

          {workspaceMode === 'academy' && (
            <GuidedAcademy
              completedModuleIds={completedModuleIds}
              completedChallengeIds={completedChallengeIds}
              totalXp={totalXp}
              selectedModuleId={selectedModuleId}
              onSelectModule={setSelectedModuleId}
              onCompleteModule={handleCompleteModule}
              onCompleteChallenge={handleCompleteChallenge}
              onOpenScanner={() => setWorkspaceMode('scanner')}
              onOpenSandbox={() => setWorkspaceMode('sandbox')}
            />
          )}

          {workspaceMode === 'scanner' && (
            <VulnerabilityScanner
              onUnlockAchievement={unlockAchievement}
              onStudyLayer={jumpToLayerModule}
              onOpenSoc={() => scrollToSection('workbench', 'soc')}
            />
          )}

          {workspaceMode === 'toolkit' && (
            <CyberToolkit
              mitigatedAdvisoryIds={mitigatedAdvisoryIds}
              onToggleMitigateAdvisory={handleToggleMitigateAdvisory}
              onStudyLayer={jumpToLayerModule}
              onProbeLayerInSandbox={probeLayerInSandbox}
              initialTab={toolkitActiveTab}
            />
          )}

          {workspaceMode === 'sandbox' && (
            <HackerSandbox
              onUnlockAchievement={unlockAchievement}
              isolatedDeviceIds={isolatedDeviceIds}
              quarantinedArtifactIds={quarantinedArtifactIds}
              customDevices={customDevices}
              preferredDeviceId={sandboxTargetDeviceId}
              preferredLayer={sandboxTargetLayer}
            />
          )}

          {workspaceMode === 'soc' && (
            <BlueTeamSoc
              isolatedDeviceIds={isolatedDeviceIds}
              onToggleIsolateDevice={handleToggleIsolateDevice}
              quarantinedArtifactIds={quarantinedArtifactIds}
              onQuarantineArtifact={handleQuarantineArtifact}
              mitigatedCveCount={mitigatedAdvisoryIds.length}
              onUnlockAchievement={unlockAchievement}
            />
          )}

          {workspaceMode === 'ctf' && (
            <CtfArena
              solvedCtfIds={solvedCtfIds}
              onSolveCtf={handleSolveCtf}
              ctfCallsign={ctfCallsign}
              onChangeCallsign={setCtfCallsign}
              customCtfs={customCtfs}
            />
          )}

          {workspaceMode === 'wargame' && (
            <WarGameArena
              onUnlockAchievement={unlockAchievement}
              onRecordWarGameWin={handleRecordWarGameWin}
            />
          )}

          {workspaceMode === 'threatmodel' && (
            <ThreatModelingStudio
              onUnlockAchievement={unlockAchievement}
              onDeployToSandbox={deployThreatModelToSandbox}
              onThreatModelHardened={setThreatModelHardened}
            />
          )}

          {workspaceMode === 'studio' && (
            <ScenarioStudio
              customDevices={customDevices}
              customCtfs={customCtfs}
              onAddCustomDevice={handleAddCustomDevice}
              onDeleteCustomDevice={handleDeleteCustomDevice}
              onAddCustomCtf={handleAddCustomCtf}
              onDeleteCustomCtf={handleDeleteCustomCtf}
              onImportBundle={handleImportScenarioBundle}
              onTestInSandbox={() => scrollToSection('workbench', 'sandbox')}
              onTestInCtf={() => scrollToSection('workbench', 'ctf')}
              onUnlockAchievement={unlockAchievement}
            />
          )}

          {workspaceMode === 'library' && (
            <CyberLibrary
              onOpenToolkitTab={handleOpenToolkitFromLibrary}
              onOpenSandbox={() => scrollToSection('workbench', 'sandbox')}
              onOpenAcademy={() => scrollToSection('workbench', 'academy')}
            />
          )}
        </section>

        {/* Defense Guide & Standards - shown when in full view or learning path perspective */}
        {(viewPerspectiveMode === 'all' || workspaceMode === 'academy') && (
          <DefenseGuide
            onJumpToModule={(moduleId) => {
              setSelectedModuleId(moduleId);
              selectPerspective('academy');
            }}
          />
        )}

        {/* Local Progress & Milestones Tracking */}
        {(viewPerspectiveMode === 'all' || workspaceMode === 'academy') && (
          <ProgressOverview
            completedModuleIds={completedModuleIds}
            completedChallengeIds={completedChallengeIds}
            unlockedAchievementIds={unlockedAchievementIds}
            solvedCtfIds={solvedCtfIds}
            totalCtfCount={CTF_CHALLENGES.length + customCtfs.length}
            wonWarGameCount={wonWarGameIds.length}
            totalWarGameCount={WARGAME_ADVERSARIES.length}
            mitigatedCveCount={mitigatedAdvisoryIds.length}
            totalCveCount={THREAT_ADVISORIES.length}
            isolatedCount={isolatedDeviceIds.length}
            threatModelHardened={threatModelHardened}
            totalXp={totalXp}
            onJumpToLayer={jumpToLayerModule}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-slate-800/80 bg-[#090E1A]">
        <div className="mx-auto flex max-w-[1240px] flex-col sm:flex-row items-center justify-between gap-4 px-6 py-6 text-xs text-slate-400">
          <p>Vanguard Lab · Offline-Capable Educational Mobile Cybersecurity Simulator</p>
          <p>Runs 100% locally in your browser with zero external API keys.</p>
        </div>
      </footer>
    </div>
  );
}
