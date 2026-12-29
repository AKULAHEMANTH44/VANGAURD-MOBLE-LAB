import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Unlock,
  X,
} from 'lucide-react';
import {
  INITIAL_PERSISTENCE_ARTIFACTS,
  INITIAL_SOC_LOGS,
  SOC_INCIDENT_DEVICES,
  SOC_STREAM_POOL,
} from '../data/socData';
import { SocLogEntry } from '../types/lab';
import { sanitizePlainInput } from '../utils/security';

interface BlueTeamSocProps {
  isolatedDeviceIds: string[];
  onToggleIsolateDevice: (deviceId: string) => void;
  quarantinedArtifactIds: string[];
  onQuarantineArtifact: (artifactId: string) => void;
  mitigatedCveCount: number;
  onUnlockAchievement?: (achievementId: string) => void;
}

function nowStamp(): string {
  return new Date().toTimeString().slice(0, 8);
}

export default function BlueTeamSoc({
  isolatedDeviceIds,
  onToggleIsolateDevice,
  quarantinedArtifactIds,
  onQuarantineArtifact,
  mitigatedCveCount,
  onUnlockAchievement,
}: BlueTeamSocProps) {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(SOC_INCIDENT_DEVICES[2].id);
  const [logs, setLogs] = useState<SocLogEntry[]>(() => INITIAL_SOC_LOGS);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Critical' | 'Warning' | 'Nominal'>(
    'All'
  );
  const [deviceFilter, setDeviceFilter] = useState<'all' | 'selected'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | SocLogEntry['source']>('all');
  const [logSearch, setLogSearch] = useState<string>('');
  const [caseExportNote, setCaseExportNote] = useState<string | null>(null);
  const [selectedTimelineIndices, setSelectedTimelineIndices] = useState<Record<string, number[]>>(
    {}
  );
  const [verifiedTimelines, setVerifiedTimelines] = useState<Record<string, boolean>>({});
  const streamCursor = useRef<number>(0);

  const emitNextLog = () => {
    const template = SOC_STREAM_POOL[streamCursor.current % SOC_STREAM_POOL.length];
    streamCursor.current += 1;
    const isIsolated = isolatedDeviceIds.includes(template.deviceId);
    const nextEntry: SocLogEntry = {
      ...template,
      id: `soc-${Date.now()}-${streamCursor.current}`,
      timestamp: nowStamp(),
      severity: isIsolated ? 'Nominal' : template.severity,
      message: isIsolated
        ? `[CONTAINED] Traffic blocked from isolated host ${template.deviceIp}`
        : template.message,
    };
    setLogs((prev) => [nextEntry, ...prev.slice(0, 29)]);
  };

  useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setInterval(() => {
      emitNextLog();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isStreaming, isolatedDeviceIds]);

  const selectedDevice = useMemo(
    () => SOC_INCIDENT_DEVICES.find((d) => d.id === selectedDeviceId) ?? SOC_INCIDENT_DEVICES[0],
    [selectedDeviceId]
  );

  const visibleLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return logs.filter((entry) => {
      if (severityFilter !== 'All' && entry.severity !== severityFilter) return false;
      if (deviceFilter === 'selected' && entry.deviceId !== selectedDeviceId) return false;
      if (sourceFilter !== 'all' && entry.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        entry.message.toLowerCase().includes(q) ||
        entry.deviceIp.toLowerCase().includes(q) ||
        entry.layer.toLowerCase().includes(q) ||
        entry.source.toLowerCase().includes(q)
      );
    });
  }, [logs, severityFilter, deviceFilter, sourceFilter, logSearch, selectedDeviceId]);

  const deviceArtifacts = useMemo(
    () => INITIAL_PERSISTENCE_ARTIFACTS.filter((a) => a.deviceId === selectedDeviceId),
    [selectedDeviceId]
  );

  // Check SOC containment achievement
  useEffect(() => {
    const timelineDone = Object.values(verifiedTimelines).some(Boolean);
    if (
      isolatedDeviceIds.length > 0 &&
      quarantinedArtifactIds.length > 0 &&
      timelineDone
    ) {
      onUnlockAchievement?.('ach-soc-responder');
    }
  }, [isolatedDeviceIds, quarantinedArtifactIds, verifiedTimelines, onUnlockAchievement]);

  const currentTimelinePicks = selectedTimelineIndices[selectedDeviceId] ?? [];
  const isTimelineVerified = Boolean(verifiedTimelines[selectedDeviceId]);

  const handlePickTimelineCard = (eventIndex: number) => {
    if (isTimelineVerified) return;
    setSelectedTimelineIndices((prev) => {
      const current = prev[selectedDeviceId] ?? [];
      if (current.includes(eventIndex)) {
        return {
          ...prev,
          [selectedDeviceId]: current.filter((i) => i !== eventIndex),
        };
      }
      const next = [...current, eventIndex];
      if (next.length === selectedDevice.timelineEvents.length) {
        const expected = selectedDevice.timelineEvents.map((_, idx) => idx);
        const matches = next.every((val, pos) => val === expected[pos]);
        if (matches) {
          setVerifiedTimelines((v) => ({ ...v, [selectedDeviceId]: true }));
        }
      }
      return { ...prev, [selectedDeviceId]: next };
    });
  };

  const resetTimeline = () => {
    setSelectedTimelineIndices((prev) => ({ ...prev, [selectedDeviceId]: [] }));
    setVerifiedTimelines((prev) => ({ ...prev, [selectedDeviceId]: false }));
  };

  const renderLogSeverity = (sev: SocLogEntry['severity']) => {
    if (sev === 'Critical') {
      return (
        <span className="inline-flex items-center gap-1 text-rose-400 font-medium shrink-0">
          <ShieldAlert className="h-3.5 w-3.5" />
          Critical
        </span>
      );
    }
    if (sev === 'Warning') {
      return (
        <span className="inline-flex items-center gap-1 text-amber-400 font-medium shrink-0">
          <AlertTriangle className="h-3.5 w-3.5" />
          Warning
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-emerald-400 font-medium shrink-0">
        <ShieldCheck className="h-3.5 w-3.5" />
        Nominal
      </span>
    );
  };

  return (
    <section id="soc" className="space-y-8">
      {/* Header + Live Stream Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Mobile Forensics &amp; Blue-Team SOC Center · Subnet 10.0.42.0/24
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Triage Live Telemetry, Quarantine Persistence &amp; Isolate Hosts
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Monitor simulated kernel and logcat streams across all seven layers, contain abnormal
            battery or egress spikes by isolating virtual devices on the subnet, and reconstruct
            forensic attack timelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => setIsStreaming((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isStreaming
                ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-200'
                : 'border-slate-700 bg-[#111827] text-slate-300 hover:text-white'
            }`}
          >
            {isStreaming ? (
              <>
                <Pause className="h-3.5 w-3.5 text-emerald-400" />
                SOC Stream: Active
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-sky-400" />
                SOC Stream: Paused
              </>
            )}
          </button>

          <button
            type="button"
            onClick={emitNextLog}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Emit Telemetry Event
          </button>

          <button
            type="button"
            onClick={() => {
              const caseFile = {
                generatedAt: new Date().toISOString(),
                mode: '100% Local Blue-Team SOC Forensic Case File',
                focusDevice: selectedDevice.deviceName,
                focusIp: selectedDevice.mockIp,
                hostIsolated: isolatedDeviceIds.includes(selectedDevice.id),
                isolatedFleetCount: isolatedDeviceIds.length,
                quarantinedArtifacts: deviceArtifacts.map((a) => ({
                  packageId: a.packageId,
                  layer: a.layer,
                  quarantined: quarantinedArtifactIds.includes(a.id),
                })),
                timelineReconstructed: isTimelineVerified,
                matchedTelemetryEvents: visibleLogs.slice(0, 25),
              };
              const blob = new Blob([JSON.stringify(caseFile, null, 2)], {
                type: 'application/json;charset=utf-8',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `vanguard-soc-case-${selectedDevice.id}-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
              setCaseExportNote(`Exported forensic case file for ${selectedDevice.deviceName}.`);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export Case File
          </button>
        </div>
      </div>

      {caseExportNote && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{caseExportNote}</span>
        </div>
      )}

      {/* Synced Fleet Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {SOC_INCIDENT_DEVICES.map((dev) => {
          const isolated = isolatedDeviceIds.includes(dev.id);
          const selected = dev.id === selectedDeviceId;
          const deviceQuarantined = INITIAL_PERSISTENCE_ARTIFACTS.filter(
            (a) => a.deviceId === dev.id && quarantinedArtifactIds.includes(a.id)
          ).length;
          const totalDevArtifacts = INITIAL_PERSISTENCE_ARTIFACTS.filter(
            (a) => a.deviceId === dev.id
          ).length;

          const effectiveEgress = isolated
            ? 0
            : Math.max(8, dev.outboundKbPerMin - deviceQuarantined * 180);
          const effectiveBattery = isolated
            ? 3
            : Math.max(4, dev.batteryAnomalyPct - deviceQuarantined * 15);

          return (
            <div
              key={dev.id}
              onClick={() => setSelectedDeviceId(dev.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedDeviceId(dev.id);
                }
              }}
              className={`rounded-xl border p-4 space-y-3 transition-colors cursor-pointer ${
                selected
                  ? 'border-sky-500/80 bg-[#162032]'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono tabular-nums text-sky-400">{dev.mockIp}</span>
                {isolated ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <Lock className="h-3.5 w-3.5" />
                    Isolated
                  </span>
                ) : dev.id === 'vanguard-hardened' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Nominal
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Alert
                  </span>
                )}
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-100 truncate">{dev.deviceName}</p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{dev.osBuild}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono tabular-nums">
                <div className="rounded-md border border-slate-800 bg-[#0B1120] p-2">
                  <span className="block text-[10px] text-slate-500 font-sans">Battery Spike</span>
                  <span className={effectiveBattery > 20 ? 'text-amber-300' : 'text-emerald-400'}>
                    +{effectiveBattery}%
                  </span>
                </div>
                <div className="rounded-md border border-slate-800 bg-[#0B1120] p-2">
                  <span className="block text-[10px] text-slate-500 font-sans">Egress Rate</span>
                  <span className={effectiveEgress > 150 ? 'text-rose-400' : 'text-emerald-400'}>
                    {effectiveEgress} KB/m
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {deviceQuarantined}/{totalDevArtifacts} quarantined
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleIsolateDevice(dev.id);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    isolated
                      ? 'border border-slate-700 bg-[#0B1120] text-slate-300 hover:text-white'
                      : 'bg-rose-600 text-white hover:bg-rose-500'
                  }`}
                >
                  {isolated ? (
                    <>
                      <Unlock className="h-3 w-3" />
                      Restore
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      Isolate Host
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Two-Column Investigation Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Live Kernel & Logcat Forensic Stream */}
        <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Terminal className="h-4 w-4 text-sky-400" />
                Kernel &amp; Logcat Forensic Stream
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {mitigatedCveCount} CVEs mitigated in Toolkit
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
                {(['All', 'Critical', 'Warning', 'Nominal'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                      severityFilter === sev
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setDeviceFilter((f) => (f === 'all' ? 'selected' : 'all'))}
                className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
              >
                {deviceFilter === 'all' ? 'Scope: All Devices' : `Scope: ${selectedDevice.mockIp}`}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <label htmlFor="soc-log-search" className="sr-only">
                  Search telemetry logs for IOCs, IP addresses, or layers
                </label>
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  id="soc-log-search"
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(sanitizePlainInput(e.target.value, 80))}
                  placeholder="Hunt IOCs (e.g. 5555, shared_prefs, DNS, Accessibility)..."
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] pl-8 pr-8 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
                {logSearch && (
                  <button
                    type="button"
                    onClick={() => setLogSearch('')}
                    aria-label="Clear log search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label="Filter telemetry source"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(e.target.value as 'all' | SocLogEntry['source'])
                }
                className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
              >
                <option value="all">All Sources</option>
                <option value="kernel">kernel</option>
                <option value="logcat">logcat</option>
                <option value="netmon">netmon</option>
                <option value="enclave">enclave</option>
              </select>
            </div>
          </div>

          <div
            className="h-[460px] overflow-y-auto divide-y divide-slate-800/80 bg-[#070B14]"
            aria-live="polite"
          >
            {visibleLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <p className="text-xs font-semibold text-slate-200">
                  No telemetry events match the active IOC filters
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSeverityFilter('All');
                    setDeviceFilter('all');
                    setSourceFilter('all');
                    setLogSearch('');
                  }}
                  className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  Reset Log Filters
                </button>
              </div>
            ) : (
              visibleLogs.map((entry) => (
                <div key={entry.id} className="px-4 py-3 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
                    <span className="text-slate-400">
                      {entry.timestamp} · {entry.deviceIp} · {entry.source} · [{entry.layer}]
                    </span>
                    {renderLogSeverity(entry.severity)}
                  </div>
                  <p className="font-mono text-xs text-slate-200 leading-relaxed">{entry.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Persistence Artifacts Quarantine + Attack Timeline Reconstruction */}
        <div className="xl:col-span-6 space-y-6">
          {/* Persistence Artifacts Quarantine */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-sky-400" />
                  Persistence Artifacts · {selectedDevice.deviceName}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedDevice.alertHeadline}
                </p>
              </div>
            </div>

            {deviceArtifacts.length === 0 ? (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/15 p-4 text-xs text-emerald-200 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                No malicious persistence artifacts detected on {selectedDevice.deviceName}.
              </div>
            ) : (
              <div className="space-y-2.5">
                {deviceArtifacts.map((art) => {
                  const quarantined = quarantinedArtifactIds.includes(art.id);
                  return (
                    <div
                      key={art.id}
                      className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-mono text-sky-400">
                          [{art.layer}] {art.packageId} · {art.hookType}
                        </p>
                        <p className="text-xs text-slate-300 leading-relaxed">{art.indicator}</p>
                      </div>

                      {quarantined ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Quarantined
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onQuarantineArtifact(art.id)}
                          className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Quarantine Package
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Attack Timeline Reconstruction */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Reconstruct Forensic Attack Timeline
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click the 3 evidence cards below in exact chronological order (Step 1 → Step 2 →
                  Step 3).
                </p>
              </div>
              <button
                type="button"
                onClick={resetTimeline}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Order
              </button>
            </div>

            <div className="space-y-2.5">
              {selectedDevice.timelineShuffleOrder.map((eventIdx) => {
                const evt = selectedDevice.timelineEvents[eventIdx];
                const pickOrder = currentTimelinePicks.indexOf(eventIdx);
                const selected = pickOrder !== -1;

                return (
                  <button
                    key={eventIdx}
                    type="button"
                    onClick={() => handlePickTimelineCard(eventIdx)}
                    className={`w-full text-left rounded-lg border p-3.5 transition-colors cursor-pointer ${
                      isTimelineVerified
                        ? 'border-emerald-500/40 bg-emerald-950/20'
                        : selected
                        ? 'border-sky-500/70 bg-[#162032]'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-200">{evt.phase}</span>
                      {selected && (
                        <span className="font-mono text-sky-400 font-semibold">
                          Selected #{pickOrder + 1}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">{evt.detail}</p>
                  </button>
                );
              })}
            </div>

            {currentTimelinePicks.length === selectedDevice.timelineEvents.length && (
              <div
                className={`rounded-lg border p-3.5 text-xs flex items-center gap-2 ${
                  isTimelineVerified
                    ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                }`}
              >
                {isTimelineVerified ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>
                      Timeline verified! Root-cause sequence reconstructed for{' '}
                      {selectedDevice.deviceName}.
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
                    <span>
                      Sequence out of order. Click Reset Order and trace from initial access to
                      final impact.
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
