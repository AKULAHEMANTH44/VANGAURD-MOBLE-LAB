import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Swords,
} from 'lucide-react';
import {
  RED_ENGINE_MOVES,
  WARGAME_ADVERSARIES,
  WARGAME_DEFENSE_ACTIONS,
} from '../data/warGameData';
import {
  TargetLayer,
  WarGameAdversary,
  WarGameTimelineEvent,
} from '../types/lab';

interface WarGameArenaProps {
  onUnlockAchievement?: (achievementId: string) => void;
  onRecordWarGameWin?: (adversaryId: string) => void;
}

type LayerDefenseState = 'exposed' | 'breached' | 'hardened';

interface MatchState {
  status: 'ready' | 'running' | 'paused' | 'won' | 'lost';
  tick: number;
  exfilPct: number;
  isolationTicksLeft: number;
  isolationRechargeTicks: number;
  nextIntentLayer: TargetLayer | null;
  layerStates: Record<TargetLayer, LayerDefenseState>;
  timeline: WarGameTimelineEvent[];
  blockedCount: number;
  breachedCount: number;
}

const ALL_LAYERS: TargetLayer[] = [
  'network',
  'app',
  'storage',
  'auth',
  'bridge',
  'os',
  'hardware',
];

function stampNow(): string {
  return new Date().toTimeString().slice(0, 8);
}

function buildInitialMatch(adversary: WarGameAdversary): MatchState {
  const layerStates = {} as Record<TargetLayer, LayerDefenseState>;
  for (const layer of ALL_LAYERS) {
    layerStates[layer] = adversary.initialExposedLayers.includes(layer)
      ? 'exposed'
      : 'hardened';
  }
  const firstTarget =
    adversary.attackPriority.find((l) => layerStates[l] !== 'hardened') ?? null;

  return {
    status: 'ready',
    tick: 0,
    exfilPct: 0,
    isolationTicksLeft: 0,
    isolationRechargeTicks: 0,
    nextIntentLayer: firstTarget,
    layerStates,
    blockedCount: 0,
    breachedCount: 0,
    timeline: [
      {
        id: 'init-0',
        tick: 0,
        timestamp: stampNow(),
        actor: 'System',
        layer: 'subnet',
        outcome: 'Info',
        mitreRef: 'NIST SP 800-61',
        detail: `War Game initialized: "${adversary.name}" targeting ${adversary.targetDeviceName}. Harden all 7 layers before data exfiltration reaches 100%.`,
      },
    ],
  };
}

function pickNextPriorityLayer(
  adversary: WarGameAdversary,
  layerStates: Record<TargetLayer, LayerDefenseState>
): TargetLayer | null {
  const unbreached = adversary.attackPriority.find(
    (l) => layerStates[l] === 'exposed'
  );
  if (unbreached) return unbreached;
  const breached = adversary.attackPriority.find(
    (l) => layerStates[l] === 'breached'
  );
  return breached ?? null;
}

function stepRedEngine(prev: MatchState, adversary: WarGameAdversary): MatchState {
  if (prev.status === 'won' || prev.status === 'lost') return prev;

  const nextTick = prev.tick + 1;
  const remainingUnHardened = ALL_LAYERS.filter(
    (l) => prev.layerStates[l] !== 'hardened'
  );

  if (remainingUnHardened.length === 0) {
    return {
      ...prev,
      tick: nextTick,
      status: 'won',
      nextIntentLayer: null,
      timeline: [
        ...prev.timeline,
        {
          id: `sys-win-${nextTick}-${Date.now()}`,
          tick: nextTick,
          timestamp: stampNow(),
          actor: 'System',
          layer: 'subnet',
          outcome: 'Hardened',
          mitreRef: 'Zero-Trust Verified',
          detail: 'All 7 security layers verified hardened. Intrusion fully neutralized.',
        },
      ],
    };
  }

  // If subnet isolation is active, exfiltration and lateral movement are halted
  if (prev.isolationTicksLeft > 0) {
    const newIso = prev.isolationTicksLeft - 1;
    const newRecharge = newIso === 0 ? 2 : 0;
    const blockedEvt: WarGameTimelineEvent = {
      id: `red-iso-${nextTick}-${Date.now()}`,
      tick: nextTick,
      timestamp: stampNow(),
      actor: 'Red Engine',
      layer: 'subnet',
      outcome: 'Blocked',
      mitreRef: 'Subnet Boundary',
      detail: `Node ${adversary.targetIp} is isolated on 10.0.42.0/24 — C2 exfiltration stalled (${newIso} isolation turns left).`,
    };
    return {
      ...prev,
      tick: nextTick,
      isolationTicksLeft: newIso,
      isolationRechargeTicks: newRecharge,
      blockedCount: prev.blockedCount + 1,
      timeline: [...prev.timeline, blockedEvt],
    };
  }

  const nextRecharge = Math.max(0, prev.isolationRechargeTicks - 1);
  const targetLayer =
    prev.nextIntentLayer ?? pickNextPriorityLayer(adversary, prev.layerStates);

  if (!targetLayer) {
    return {
      ...prev,
      tick: nextTick,
      isolationRechargeTicks: nextRecharge,
      status: 'won',
    };
  }

  const moveMeta = RED_ENGINE_MOVES[targetLayer];
  const currentState = prev.layerStates[targetLayer];

  // Defender preemptively hardened the layer Red Engine queued next
  if (currentState === 'hardened') {
    const pivotLayer = pickNextPriorityLayer(adversary, prev.layerStates);
    const blockedEvt: WarGameTimelineEvent = {
      id: `red-blk-${nextTick}-${Date.now()}`,
      tick: nextTick,
      timestamp: stampNow(),
      actor: 'Red Engine',
      layer: targetLayer,
      outcome: 'Blocked',
      mitreRef: moveMeta.mitreRef,
      detail: `${moveMeta.blockedText}${
        pivotLayer ? ` Pivoting next probe to [${pivotLayer}].` : ''
      }`,
    };
    return {
      ...prev,
      tick: nextTick,
      isolationRechargeTicks: nextRecharge,
      blockedCount: prev.blockedCount + 1,
      nextIntentLayer: pivotLayer,
      timeline: [...prev.timeline, blockedEvt],
    };
  }

  // If layer is exposed, breach it; if already breached, accelerate data exfiltration
  const nextLayerStates = { ...prev.layerStates };
  let newBreachedCount = prev.breachedCount;
  let eventDetail = '';

  if (currentState === 'exposed') {
    nextLayerStates[targetLayer] = 'breached';
    newBreachedCount += 1;
    eventDetail = `${moveMeta.probeText} ${moveMeta.breachText}`;
  } else {
    eventDetail = `Red engine leveraged compromised [${targetLayer}] foothold to stage outbound data blocks.`;
  }

  const activeBreaches = ALL_LAYERS.filter(
    (l) => nextLayerStates[l] === 'breached'
  ).length;
  const exfilGain = adversary.tickExfilBase + activeBreaches * 3;
  const nextExfil = Math.min(100, prev.exfilPct + exfilGain);
  const nextTarget = pickNextPriorityLayer(adversary, nextLayerStates);

  const breachEvt: WarGameTimelineEvent = {
    id: `red-br-${nextTick}-${Date.now()}`,
    tick: nextTick,
    timestamp: stampNow(),
    actor: 'Red Engine',
    layer: targetLayer,
    outcome: 'Breached',
    mitreRef: moveMeta.mitreRef,
    detail: `${eventDetail} (+${exfilGain}% exfiltration)`,
  };

  const lost = nextExfil >= 100;
  const extraLose: WarGameTimelineEvent[] = lost
    ? [
        {
          id: `sys-loss-${nextTick}-${Date.now()}`,
          tick: nextTick,
          timestamp: stampNow(),
          actor: 'System',
          layer: 'subnet',
          outcome: 'Breached',
          mitreRef: 'Exfiltration Complete',
          detail:
            'Data exfiltration reached 100%. Review the After-Action Replay below to identify which layer enabled the pivot.',
        },
      ]
    : [];

  return {
    ...prev,
    tick: nextTick,
    status: lost ? 'lost' : prev.status,
    exfilPct: nextExfil,
    isolationRechargeTicks: nextRecharge,
    layerStates: nextLayerStates,
    breachedCount: newBreachedCount,
    nextIntentLayer: lost ? null : nextTarget,
    timeline: [...prev.timeline, breachEvt, ...extraLose],
  };
}

export default function WarGameArena({
  onUnlockAchievement,
  onRecordWarGameWin,
}: WarGameArenaProps) {
  const [selectedAdversaryId, setSelectedAdversaryId] = useState<string>(
    WARGAME_ADVERSARIES[1].id
  );
  const [playMode, setPlayMode] = useState<'realtime' | 'turn'>('realtime');
  const [tickMs, setTickMs] = useState<number>(3000);
  const [match, setMatch] = useState<MatchState>(() =>
    buildInitialMatch(WARGAME_ADVERSARIES[1])
  );
  const [replayCursor, setReplayCursor] = useState<number | null>(null);
  const [actorFilter, setActorFilter] = useState<'all' | 'Red Engine' | 'Blue Defender'>('all');
  const [aarExported, setAarExported] = useState<string | null>(null);

  const adversary = useMemo(
    () =>
      WARGAME_ADVERSARIES.find((a) => a.id === selectedAdversaryId) ??
      WARGAME_ADVERSARIES[0],
    [selectedAdversaryId]
  );

  // Real-time adaptive Red-Team interval
  useEffect(() => {
    if (playMode !== 'realtime' || match.status !== 'running') return;
    const timer = window.setInterval(() => {
      setMatch((prev) => stepRedEngine(prev, adversary));
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [playMode, match.status, tickMs, adversary]);

  // Unlock achievement and record victory on winning a War Game
  useEffect(() => {
    if (match.status === 'won') {
      onUnlockAchievement?.('ach-wargame-defender');
      onRecordWarGameWin?.(adversary.id);
    }
  }, [match.status, adversary.id, onUnlockAchievement, onRecordWarGameWin]);

  const handleSelectAdversary = (adv: WarGameAdversary) => {
    setSelectedAdversaryId(adv.id);
    setMatch(buildInitialMatch(adv));
    setReplayCursor(null);
  };

  const handleStartOrToggle = () => {
    setReplayCursor(null);
    setMatch((prev) => {
      if (prev.status === 'won' || prev.status === 'lost') {
        const fresh = buildInitialMatch(adversary);
        return { ...fresh, status: 'running' };
      }
      if (prev.status === 'running') {
        return { ...prev, status: 'paused' };
      }
      return { ...prev, status: 'running' };
    });
  };

  const handleReset = () => {
    setMatch(buildInitialMatch(adversary));
    setReplayCursor(null);
  };

  const handleManualRedStep = () => {
    setReplayCursor(null);
    setMatch((prev) => {
      const activePrev =
        prev.status === 'ready' ? { ...prev, status: 'paused' as const } : prev;
      return stepRedEngine(activePrev, adversary);
    });
  };

  const handleDeployDefense = (layer: TargetLayer) => {
    setMatch((prev) => {
      if (prev.status === 'won' || prev.status === 'lost') return prev;
      if (prev.layerStates[layer] === 'hardened') return prev;

      const actionMeta = WARGAME_DEFENSE_ACTIONS.find((a) => a.layer === layer);
      const nextLayerStates: Record<TargetLayer, LayerDefenseState> = {
        ...prev.layerStates,
        [layer]: 'hardened',
      };
      const allHardened = ALL_LAYERS.every(
        (l) => nextLayerStates[l] === 'hardened'
      );

      const defenseEvt: WarGameTimelineEvent = {
        id: `blue-${layer}-${prev.tick}-${Date.now()}`,
        tick: prev.tick,
        timestamp: stampNow(),
        actor: 'Blue Defender',
        layer,
        outcome: 'Hardened',
        mitreRef: actionMeta?.shortAction ?? 'Countermeasure',
        detail:
          actionMeta?.countermeasureText ??
          `Hardened [${layer}] layer controls.`,
      };

      const victoryEvt: WarGameTimelineEvent[] = allHardened
        ? [
            {
              id: `sys-win-${prev.tick}-${Date.now()}`,
              tick: prev.tick,
              timestamp: stampNow(),
              actor: 'System',
              layer: 'subnet',
              outcome: 'Hardened',
              mitreRef: 'Zero-Trust Contained',
              detail: `Victory! Every layer on ${adversary.targetDeviceName} secured at ${prev.exfilPct}% exfiltration.`,
            },
          ]
        : [];

      return {
        ...prev,
        status: allHardened ? 'won' : prev.status === 'ready' ? 'running' : prev.status,
        layerStates: nextLayerStates,
        nextIntentLayer: allHardened
          ? null
          : prev.nextIntentLayer,
        timeline: [...prev.timeline, defenseEvt, ...victoryEvt],
      };
    });
  };

  const handleIsolateNode = () => {
    setMatch((prev) => {
      if (prev.status === 'won' || prev.status === 'lost') return prev;
      if (prev.isolationTicksLeft > 0 || prev.isolationRechargeTicks > 0) {
        return prev;
      }
      const isoEvt: WarGameTimelineEvent = {
        id: `blue-iso-${prev.tick}-${Date.now()}`,
        tick: prev.tick,
        timestamp: stampNow(),
        actor: 'Blue Defender',
        layer: 'subnet',
        outcome: 'Contained',
        mitreRef: '10.0.42.0/24 Quarantine',
        detail: `Emergency SOC isolation deployed on ${adversary.targetIp}. Outbound traffic halted for 3 adversary turns.`,
      };
      return {
        ...prev,
        status: prev.status === 'ready' ? 'running' : prev.status,
        isolationTicksLeft: 3,
        timeline: [...prev.timeline, isoEvt],
      };
    });
  };

  const hardenedCount = ALL_LAYERS.filter(
    (l) => match.layerStates[l] === 'hardened'
  ).length;

  const visibleTimeline = useMemo(() => {
    const sliced =
      replayCursor === null ? match.timeline : match.timeline.slice(0, replayCursor + 1);
    if (actorFilter === 'all') return sliced;
    return sliced.filter((evt) => evt.actor === actorFilter);
  }, [match.timeline, replayCursor, actorFilter]);

  const activeReplayEvent =
    replayCursor !== null
      ? match.timeline[replayCursor] ?? match.timeline[match.timeline.length - 1]
      : match.timeline[match.timeline.length - 1];

  const exportAfterActionReport = () => {
    const aar = {
      generatedAt: new Date().toISOString(),
      executionMode: '100% Local Purple-Team War Game After-Action Report',
      adversary: adversary.name,
      targetDevice: adversary.targetDeviceName,
      targetIp: adversary.targetIp,
      outcomeStatus: match.status,
      totalTurns: match.tick,
      finalExfiltrationPct: match.exfilPct,
      attacksBlocked: match.blockedCount,
      layersBreached: match.breachedCount,
      finalSevenLayerStates: match.layerStates,
      chronologicalTimeline: match.timeline,
    };
    const blob = new Blob([JSON.stringify(aar, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanguard-wargame-aar-${adversary.id}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setAarExported('Exported local After-Action Report JSON.');
  };

  return (
    <section id="wargame" className="space-y-8">
      {/* Header + Engine Mode Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Automated Purple-Team War Games · Local Heuristic Adversary Engine
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Defend Against Adaptive Red-Team Intrusions Across All 7 Layers
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            A deterministic browser state machine probes exposed mobile layers, harvests
            tokens, and pivots around defenses in real time or turn-by-turn. Deploy
            countermeasures and subnet isolation before exfiltration hits 100%.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1">
            <button
              type="button"
              onClick={() => setPlayMode('realtime')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playMode === 'realtime'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Real-Time Pressure
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayMode('turn');
                setMatch((prev) =>
                  prev.status === 'running' ? { ...prev, status: 'paused' } : prev
                );
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playMode === 'turn'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              Turn-Based
            </button>
          </div>

          {playMode === 'realtime' && (
            <select
              aria-label="War game tick speed"
              value={tickMs}
              onChange={(e) => setTickMs(Number(e.target.value))}
              className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-2 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value={4000}>Pace: Deliberate (4.0s)</option>
              <option value={2800}>Pace: Standard (2.8s)</option>
              <option value={1800}>Pace: Rapid (1.8s)</option>
            </select>
          )}
        </div>
      </div>

      {/* Adversary Scenario Picker */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {WARGAME_ADVERSARIES.map((adv) => {
          const selected = adv.id === adversary.id;
          return (
            <button
              key={adv.id}
              type="button"
              onClick={() => handleSelectAdversary(adv)}
              className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                selected
                  ? 'border-sky-500/80 bg-[#162032]'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-700'
              }`}
            >
              <p className="text-xs font-mono text-sky-400">
                {adv.tier} Tier · {adv.initialExposedLayers.length} exposed layers
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-100">{adv.name}</p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{adv.summary}</p>
            </button>
          );
        })}
      </div>

      {/* War Room Status Bar + Controls */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-sky-400">{adversary.targetDeviceName}</span>
              <span className="text-slate-600">·</span>
              <span className="font-mono tabular-nums text-slate-300">
                Turn {match.tick}
              </span>
              <span className="text-slate-600">·</span>
              {match.status === 'won' ? (
                <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  <Award className="h-3.5 w-3.5" />
                  Defense Victory
                </span>
              ) : match.status === 'lost' ? (
                <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Exfiltration Breach
                </span>
              ) : match.isolationTicksLeft > 0 ? (
                <span className="inline-flex items-center gap-1 text-sky-300 font-semibold">
                  <Lock className="h-3.5 w-3.5" />
                  Node Isolated ({match.isolationTicksLeft} turns)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                  <Swords className="h-3.5 w-3.5" />
                  {match.nextIntentLayer
                    ? `Next Red Probe: [${match.nextIntentLayer}]`
                    : 'Ready to Engage'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {playMode === 'realtime' ? (
              <button
                type="button"
                onClick={handleStartOrToggle}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {match.status === 'running' ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause Simulation
                  </>
                ) : match.status === 'won' || match.status === 'lost' ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Play Again
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    {match.status === 'paused' ? 'Resume Simulation' : 'Start War Game'}
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleManualRedStep}
                disabled={match.status === 'won' || match.status === 'lost'}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Advance Red Turn
              </button>
            )}

            <button
              type="button"
              onClick={handleIsolateNode}
              disabled={
                match.status === 'won' ||
                match.status === 'lost' ||
                match.isolationTicksLeft > 0 ||
                match.isolationRechargeTicks > 0
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-950/30 px-3.5 py-2 text-xs font-medium text-amber-200 hover:bg-amber-950/50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5 text-amber-400" />
              {match.isolationTicksLeft > 0
                ? `Isolated (${match.isolationTicksLeft})`
                : match.isolationRechargeTicks > 0
                ? `Cooldown (${match.isolationRechargeTicks})`
                : 'Isolate Node'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Exfiltration Meter + Metrics */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-300">
              Adversary Data Exfiltration Progress
            </span>
            <span className="font-mono tabular-nums text-slate-200">
              {match.exfilPct}% exfiltrated · {hardenedCount}/7 layers hardened ·{' '}
              {match.blockedCount} blocked · {match.breachedCount} breached
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-transform duration-300 origin-left ${
                match.exfilPct >= 75
                  ? 'bg-rose-500'
                  : match.exfilPct >= 40
                  ? 'bg-amber-500'
                  : 'bg-sky-500'
              }`}
              style={{ transform: `scaleX(${match.exfilPct / 100})` }}
            />
          </div>
        </div>
      </div>

      {/* Main Two-Column Arena: 7-Layer Countermeasures + After-Action Event Feed & Replay */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Blue-Team SOC Countermeasure Console (7 Layers) */}
        <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Blue-Team 7-Layer Countermeasures
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Deploy targeted fixes to halt active compromises and block Red-Team pivots.
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs text-emerald-400">
              {hardenedCount}/7 secured
            </span>
          </div>

          <div className="space-y-2.5">
            {WARGAME_DEFENSE_ACTIONS.map((action) => {
              const state = match.layerStates[action.layer];
              const isTargetedNext = match.nextIntentLayer === action.layer;
              return (
                <div
                  key={action.id}
                  className={`rounded-lg border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    state === 'hardened'
                      ? 'border-emerald-500/40 bg-emerald-950/15'
                      : state === 'breached'
                      ? 'border-rose-500/50 bg-rose-950/20'
                      : isTargetedNext
                      ? 'border-amber-500/60 bg-amber-950/20'
                      : 'border-slate-800 bg-[#0B1120]'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-sky-400">[{action.layer}]</span>
                      {state === 'hardened' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Hardened
                        </span>
                      ) : state === 'breached' ? (
                        <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Breached — Patch Now
                        </span>
                      ) : isTargetedNext ? (
                        <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Under Probe
                        </span>
                      ) : (
                        <span className="text-slate-400">Exposed</span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-100">{action.label}</p>
                  </div>

                  {state === 'hardened' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
                      <CheckCircle2 className="h-4 w-4" />
                      Active
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDeployDefense(action.layer)}
                      disabled={match.status === 'won' || match.status === 'lost'}
                      className="rounded-md bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {action.shortAction}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Live Combat Log + After-Action Replay Timeline */}
        <div className="xl:col-span-6 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#070B14] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-800 bg-[#111827] flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-100">
                Purple-Team Engagement Feed
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-md border border-slate-800 bg-[#0B1120] p-0.5">
                  {(['all', 'Red Engine', 'Blue Defender'] as const).map((actor) => (
                    <button
                      key={actor}
                      type="button"
                      onClick={() => setActorFilter(actor)}
                      className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        actorFilter === actor
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {actor === 'all' ? 'All' : actor === 'Red Engine' ? 'Red' : 'Blue'}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {visibleTimeline.length} events
                </span>
              </div>
            </div>

            <div
              className="h-[360px] overflow-y-auto divide-y divide-slate-800/80 p-1"
              aria-live="polite"
            >
              {[...visibleTimeline].reverse().map((evt) => (
                <div key={evt.id} className="px-4 py-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="text-slate-400">
                      T{evt.tick} · {evt.timestamp} · {evt.actor} · [{evt.layer}]
                    </span>
                    <span
                      className={
                        evt.outcome === 'Breached'
                          ? 'text-rose-400 font-semibold'
                          : evt.outcome === 'Blocked' ||
                            evt.outcome === 'Hardened' ||
                            evt.outcome === 'Contained'
                          ? 'text-emerald-400 font-semibold'
                          : 'text-sky-400'
                      }
                    >
                      {evt.outcome} · {evt.mitreRef}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{evt.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* After-Action Replay Timeline Scrubber */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  After-Action Replay Timeline
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Scrub step-by-step through every Red-Team move and Blue-Team countermeasure.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={exportAfterActionReport}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-sky-400" />
                  Export AAR JSON
                </button>
                {replayCursor !== null && (
                  <button
                    type="button"
                    onClick={() => setReplayCursor(null)}
                    className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    Jump to Live
                  </button>
                )}
              </div>
            </div>

            {aarExported && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 px-3.5 py-2 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>{aarExported}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous replay event"
                onClick={() =>
                  setReplayCursor((curr) => {
                    const idx = curr ?? match.timeline.length - 1;
                    return Math.max(0, idx - 1);
                  })
                }
                className="rounded-md border border-slate-700 bg-[#0B1120] p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <input
                type="range"
                aria-label="Replay timeline step"
                min={0}
                max={Math.max(0, match.timeline.length - 1)}
                value={replayCursor ?? Math.max(0, match.timeline.length - 1)}
                onChange={(e) => setReplayCursor(Number(e.target.value))}
                className="flex-1 accent-sky-500 cursor-pointer"
              />

              <button
                type="button"
                aria-label="Next replay event"
                onClick={() =>
                  setReplayCursor((curr) => {
                    const idx = curr ?? match.timeline.length - 1;
                    return Math.min(match.timeline.length - 1, idx + 1);
                  })
                }
                className="rounded-md border border-slate-700 bg-[#0B1120] p-2 text-slate-300 hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <span className="font-mono tabular-nums text-xs text-slate-300 shrink-0">
                {(replayCursor ?? Math.max(0, match.timeline.length - 1)) + 1} /{' '}
                {match.timeline.length}
              </span>
            </div>

            {activeReplayEvent && (
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 text-xs space-y-1">
                <p className="font-mono text-sky-400">
                  Turn {activeReplayEvent.tick} · {activeReplayEvent.actor} ·{' '}
                  {activeReplayEvent.outcome} ({activeReplayEvent.mitreRef})
                </p>
                <p className="text-slate-200 leading-relaxed">{activeReplayEvent.detail}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
