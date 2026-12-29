import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Pause,
  Play,
  PlusCircle,
  Radio,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { THREAT_ADVISORIES } from '../data/threatIntelData';
import { FindingSeverity, TargetLayer, ThreatFeedEvent } from '../types/lab';
import { sanitizePlainInput } from '../utils/security';

function formatTimeStamp(): string {
  return new Date().toTimeString().slice(0, 8);
}

function createInitialFeed(): ThreatFeedEvent[] {
  return THREAT_ADVISORIES.slice(0, 4).map((adv, idx) => ({
    instanceId: `init-${adv.id}-${idx}`,
    receivedAt: formatTimeStamp(),
    advisory: adv,
    mitigated: false,
  }));
}

interface ThreatIntelFeedProps {
  mitigatedAdvisoryIds?: string[];
  onToggleMitigateAdvisory?: (advisoryId: string) => void;
  onStudyLayer?: (layer: TargetLayer) => void;
  onProbeLayerInSandbox?: (layer: TargetLayer) => void;
}

export default function ThreatIntelFeed({
  mitigatedAdvisoryIds,
  onToggleMitigateAdvisory,
  onStudyLayer,
  onProbeLayerInSandbox,
}: ThreatIntelFeedProps) {
  const [feedEvents, setFeedEvents] = useState<ThreatFeedEvent[]>(() => createInitialFeed());
  const [localMitigatedIds, setLocalMitigatedIds] = useState<string[]>([]);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [selectedEventId, setSelectedEventId] = useState<string>(
    () => `init-${THREAT_ADVISORIES[0].id}-0`
  );
  const [severityFilter, setSeverityFilter] = useState<'All' | FindingSeverity>('All');
  const [layerFilter, setLayerFilter] = useState<'All' | TargetLayer>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const cursorRef = useRef<number>(4);

  const activeMitigatedIds = mitigatedAdvisoryIds ?? localMitigatedIds;

  const pushNextSimulatedAlert = () => {
    const nextAdvisory = THREAT_ADVISORIES[cursorRef.current % THREAT_ADVISORIES.length];
    cursorRef.current += 1;
    const nextEvent: ThreatFeedEvent = {
      instanceId: `evt-${nextAdvisory.id}-${Date.now()}-${cursorRef.current}`,
      receivedAt: formatTimeStamp(),
      advisory: nextAdvisory,
      mitigated: false,
    };
    setFeedEvents((prev) => [nextEvent, ...prev.slice(0, 17)]);
  };

  useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setInterval(() => {
      pushNextSimulatedAlert();
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isStreaming]);

  const toggleMitigated = (advisoryId: string) => {
    if (onToggleMitigateAdvisory) {
      onToggleMitigateAdvisory(advisoryId);
    } else {
      setLocalMitigatedIds((prev) =>
        prev.includes(advisoryId) ? prev.filter((id) => id !== advisoryId) : [...prev, advisoryId]
      );
    }
  };

  const resetFeed = () => {
    cursorRef.current = 4;
    const initial = createInitialFeed();
    setFeedEvents(initial);
    setSelectedEventId(initial[0].instanceId);
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return feedEvents.filter((ev) => {
      if (severityFilter !== 'All' && ev.advisory.severity !== severityFilter) return false;
      if (layerFilter !== 'All' && ev.advisory.layer !== layerFilter) return false;
      if (!q) return true;
      return (
        ev.advisory.cveId.toLowerCase().includes(q) ||
        ev.advisory.title.toLowerCase().includes(q) ||
        ev.advisory.affectedComponent.toLowerCase().includes(q) ||
        ev.advisory.basicSummary.toLowerCase().includes(q)
      );
    });
  }, [feedEvents, severityFilter, layerFilter, searchQuery]);

  const activeEvent = useMemo(() => {
    return (
      feedEvents.find((ev) => ev.instanceId === selectedEventId) ??
      filteredEvents[0] ??
      feedEvents[0]
    );
  }, [feedEvents, filteredEvents, selectedEventId]);

  const criticalOpenCount = useMemo(
    () =>
      feedEvents.filter(
        (ev) => !activeMitigatedIds.includes(ev.advisory.id) && ev.advisory.severity === 'Critical'
      ).length,
    [feedEvents, activeMitigatedIds]
  );

  const highOpenCount = useMemo(
    () =>
      feedEvents.filter(
        (ev) => !activeMitigatedIds.includes(ev.advisory.id) && ev.advisory.severity === 'High'
      ).length,
    [feedEvents, activeMitigatedIds]
  );

  const mitigatedCount = useMemo(() => activeMitigatedIds.length, [activeMitigatedIds]);

  const renderSeverity = (severity: FindingSeverity, mitigated: boolean) => {
    if (mitigated) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
          <ShieldCheck className="h-3.5 w-3.5" />
          Patched
        </span>
      );
    }
    if (severity === 'Critical') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-400 shrink-0">
          <ShieldAlert className="h-3.5 w-3.5" />
          Critical
        </span>
      );
    }
    if (severity === 'High') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 shrink-0">
          <AlertTriangle className="h-3.5 w-3.5" />
          High
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
        <AlertTriangle className="h-3.5 w-3.5" />
        {severity}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Live Stream Control Header + Counters */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div>
            <p className="text-xs font-medium text-sky-400">
              Simulated Local Threat Stream · Zero External APIs
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              Mobile CVE Alerts &amp; Exploit Advisory Feed
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsStreaming((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isStreaming
                  ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-200'
                  : 'border-slate-700 bg-[#0B1120] text-slate-300 hover:text-white'
              }`}
            >
              {isStreaming ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-emerald-400" />
                  Live Stream: Active
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-sky-400" />
                  Live Stream: Paused
                </>
              )}
            </button>

            <button
              type="button"
              onClick={pushNextSimulatedAlert}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Emit Simulated Alert
            </button>

            <button
              type="button"
              onClick={resetFeed}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Summary Metrics Row + Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
            <p className="text-slate-400">Events in Feed</p>
            <p className="mt-1 font-mono tabular-nums text-base font-semibold text-slate-100">
              {feedEvents.length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
            <p className="text-slate-400">Open Critical CVEs</p>
            <p className="mt-1 font-mono tabular-nums text-base font-semibold text-rose-400">
              {criticalOpenCount}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
            <p className="text-slate-400">Open High CVEs</p>
            <p className="mt-1 font-mono tabular-nums text-base font-semibold text-amber-400">
              {highOpenCount}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
            <p className="text-slate-400">Mitigated in Fleet</p>
            <p className="mt-1 font-mono tabular-nums text-base font-semibold text-emerald-400">
              {mitigatedCount}
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1 w-fit">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  severityFilter === sev
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter threat feed by security layer"
              value={layerFilter}
              onChange={(e) => setLayerFilter(e.target.value as 'All' | TargetLayer)}
              className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="All">All 7 Layers</option>
              <option value="network">Network &amp; RF</option>
              <option value="app">App Sandbox</option>
              <option value="storage">Data &amp; Keystore</option>
              <option value="auth">Auth &amp; Lockscreen</option>
              <option value="bridge">Debug Bridge</option>
              <option value="os">OS &amp; Kernel</option>
              <option value="hardware">Silicon Enclave</option>
            </select>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(sanitizePlainInput(e.target.value, 80))}
                placeholder="Filter CVE ID or component..."
                aria-label="Search simulated CVE advisories"
                className="rounded-lg border border-slate-800 bg-[#0B1120] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Split: Live Feed Stream + Detailed Exploit Advisory Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Radio className="h-4 w-4 text-sky-400" />
              Incoming Advisory Stream
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {filteredEvents.length} shown
            </span>
          </div>

          <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-800/80" aria-live="polite">
            {filteredEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No simulated CVE advisories match the active filters.
              </div>
            ) : (
              filteredEvents.map((ev) => {
                const selected = activeEvent?.instanceId === ev.instanceId;
                const mitigated = activeMitigatedIds.includes(ev.advisory.id);
                return (
                  <button
                    key={ev.instanceId}
                    type="button"
                    onClick={() => setSelectedEventId(ev.instanceId)}
                    className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                      selected ? 'bg-[#162032]' : 'hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono tabular-nums text-slate-400">
                        {ev.receivedAt} · {ev.advisory.cveId} · CVSS{' '}
                        <span className="text-slate-200 font-semibold">
                          {ev.advisory.cvssScore.toFixed(1)}
                        </span>
                      </span>
                      {renderSeverity(ev.advisory.severity, mitigated)}
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-100">
                      {ev.advisory.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400 truncate">
                      {ev.advisory.affectedComponent} · <span className="capitalize">{ev.advisory.layer}</span> layer
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Exploit Advisory Breakdown Inspector */}
        {activeEvent && (() => {
          const isMitigated = activeMitigatedIds.includes(activeEvent.advisory.id);
          return (
          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
              <div className="max-w-lg">
                <p className="text-xs font-mono text-sky-400">
                  {activeEvent.advisory.cveId} · {activeEvent.advisory.standardRef}
                </p>
                <h4 className="mt-1 text-lg font-semibold text-slate-100">
                  {activeEvent.advisory.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => toggleMitigated(activeEvent.advisory.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isMitigated
                    ? 'border border-emerald-500/50 bg-emerald-950/30 text-emerald-300'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isMitigated ? 'Mitigated in Fleet' : 'Mark Mitigated'}
              </button>
            </div>

            {/* CVSS Severity Scoring Matrix */}
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">
                  Severity Score &amp; Vector
                </span>
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-100">
                  {activeEvent.advisory.cvssScore.toFixed(1)} / 10.0 ·{' '}
                  {activeEvent.advisory.severity}
                </span>
              </div>

              <p className="rounded-md border border-slate-800/80 bg-[#070B14] px-3 py-2 font-mono text-xs text-sky-300 break-all">
                {activeEvent.advisory.cvssVector}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div>
                  <p className="text-slate-500">Attack Vector</p>
                  <p className="mt-0.5 font-medium text-slate-200">
                    {activeEvent.advisory.attackVector}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Privileges</p>
                  <p className="mt-0.5 font-medium text-slate-200">
                    {activeEvent.advisory.privilegesRequired}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Interaction</p>
                  <p className="mt-0.5 font-medium text-slate-200">
                    {activeEvent.advisory.userInteraction}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Classification</p>
                  <p className="mt-0.5 font-medium text-slate-200">
                    {activeEvent.advisory.exploitMaturity}
                  </p>
                </div>
              </div>
            </div>

            {/* Plain-English + Conceptual Exploit Breakdown */}
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4">
                <p className="font-semibold text-sky-300">Basic Summary</p>
                <p className="mt-1 text-slate-300">{activeEvent.advisory.basicSummary}</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-2">
                <p className="font-semibold text-amber-300">
                  Mobile Exploit Advisory Breakdown (Conceptual Mechanics)
                </p>
                <ol className="space-y-1.5 text-slate-300">
                  {activeEvent.advisory.exploitMechanics.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-amber-400 shrink-0">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/15 p-4 space-y-2">
                <p className="font-semibold text-emerald-300">
                  Recommended Hardening &amp; Patch Actions
                </p>
                <ul className="space-y-1.5 text-emerald-100/90">
                  {activeEvent.advisory.mitigationSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono text-emerald-400 shrink-0">•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(onStudyLayer || onProbeLayerInSandbox) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onStudyLayer && (
                    <button
                      type="button"
                      onClick={() => onStudyLayer(activeEvent.advisory.layer)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                      Study {activeEvent.advisory.layer} Defense
                    </button>
                  )}
                  {onProbeLayerInSandbox && (
                    <button
                      type="button"
                      onClick={() => onProbeLayerInSandbox(activeEvent.advisory.layer)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Terminal className="h-3.5 w-3.5 text-sky-400" />
                      Probe {activeEvent.advisory.layer} in Sandbox
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          );
        })()}
      </div>
    </div>
  );
}
