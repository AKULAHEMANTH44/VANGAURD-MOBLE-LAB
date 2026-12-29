import { useEffect, useState } from 'react';
import { Activity, Download, Radio, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ThreatModelOption } from '../types/lab';

interface ZeroTrustAuditLogEntry {
  id: string;
  timestamp: string;
  layer: string;
  component: string;
  level: ThreatModelOption['level'];
  action: 'ALLOW' | 'DENY' | 'QUARANTINE';
  reason: string;
}

interface ZeroTrustAuditLoggerProps {
  chosenOptions: { node: { layer: string; nodeTitle: string }; option: ThreatModelOption }[];
  appName: string;
}

function stampNow(): string {
  return new Date().toTimeString().slice(0, 8);
}

export default function ZeroTrustAuditLogger({
  chosenOptions,
  appName,
}: ZeroTrustAuditLoggerProps) {
  const [auditEntries, setAuditEntries] = useState<ZeroTrustAuditLogEntry[]>([]);
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);

  const evaluateArchitecture = () => {
    const time = stampNow();
    const next: ZeroTrustAuditLogEntry[] = chosenOptions.map(({ node, option }, idx) => {
      let action: 'ALLOW' | 'DENY' | 'QUARANTINE' = 'ALLOW';
      let reason = 'Baseline policy check passed.';

      if (option.level === 'Vulnerable') {
        action = 'QUARANTINE';
        reason = `Vulnerable posture (${option.masvsRef}) flagged by Zero-Trust policy engine.`;
      } else if (option.level === 'Baseline') {
        action = 'DENY';
        reason = `Standard baseline insufficient for high-privilege endpoint request (${option.masvsRef}).`;
      } else {
        action = 'ALLOW';
        reason = `Hardened control (${option.masvsRef}) verified via hardware/crypto attestation.`;
      }

      return {
        id: `zt-eval-${Date.now()}-${idx}`,
        timestamp: time,
        layer: node.layer,
        component: node.nodeTitle,
        level: option.level,
        action,
        reason,
      };
    });

    setAuditEntries(next);
  };

  useEffect(() => {
    evaluateArchitecture();
  }, [chosenOptions]);

  useEffect(() => {
    if (!isLiveStreaming) return;
    const timer = window.setInterval(() => {
      const randomItem = chosenOptions[Math.floor(Math.random() * chosenOptions.length)];
      if (!randomItem) return;
      const { node, option } = randomItem;
      const actions: ('ALLOW' | 'DENY' | 'QUARANTINE')[] =
        option.level === 'Hardened' ? ['ALLOW', 'ALLOW'] : ['DENY', 'QUARANTINE', 'ALLOW'];
      const action = actions[Math.floor(Math.random() * actions.length)];
      const entry: ZeroTrustAuditLogEntry = {
        id: `zt-stream-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: stampNow(),
        layer: node.layer,
        component: node.nodeTitle,
        level: option.level,
        action,
        reason:
          action === 'ALLOW'
            ? `Dynamic device posture check verified ${option.masvsRef}.`
            : action === 'QUARANTINE'
            ? `Policy engine quarantined anomaly in ${node.nodeTitle}.`
            : `Access request blocked due to ${option.level} setting on ${node.layer} layer.`,
      };
      setAuditEntries((prev) => [entry, ...prev.slice(0, 15)]);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isLiveStreaming, chosenOptions]);

  const exportAuditLog = () => {
    const report = {
      appName,
      generatedAt: new Date().toISOString(),
      mode: '100% Local Zero-Trust Access Decision Audit Log',
      totalEntries: auditEntries.length,
      entries: auditEntries,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanguard-ztna-audit-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800/80">
        <div>
          <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Activity className="h-4 w-4 text-sky-400" />
            Real-Time Zero-Trust Access Decision Auditing Log (ZTNA)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Monitors live policy evaluations against the 7-layer architecture blueprint with zero external APIs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLiveStreaming((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isLiveStreaming
                ? 'border-emerald-500/50 bg-emerald-950/30 text-emerald-200'
                : 'border-slate-700 bg-[#0B1120] text-slate-300'
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${isLiveStreaming ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            {isLiveStreaming ? 'ZTNA Stream: Active' : 'ZTNA Stream: Paused'}
          </button>
          <button
            type="button"
            onClick={evaluateArchitecture}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Evaluate Now
          </button>
          <button
            type="button"
            onClick={exportAuditLog}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export Log JSON
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#070B14] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-800 bg-[#0B1120] flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Timestamp · Layer · Component</span>
          <span>Decision &amp; Policy Reason</span>
        </div>

        <div className="h-64 overflow-y-auto p-3 font-mono text-xs space-y-2" aria-live="polite">
          {auditEntries.map((entry) => {
            const isAllow = entry.action === 'ALLOW';
            const isQuarantine = entry.action === 'QUARANTINE';
            return (
              <div
                key={entry.id}
                className={`rounded-md border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  isAllow
                    ? 'border-emerald-500/30 bg-emerald-950/15 text-emerald-100'
                    : isQuarantine
                    ? 'border-rose-500/40 bg-rose-950/20 text-rose-100'
                    : 'border-amber-500/40 bg-amber-950/20 text-amber-100'
                }`}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="tabular-nums">[{entry.timestamp}]</span>
                    <span className="text-sky-400 font-semibold uppercase">{entry.layer}</span>
                    <span>·</span>
                    <span className="truncate">{entry.component}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">{entry.reason}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold ${
                      isAllow
                        ? 'bg-emerald-900/50 text-emerald-300'
                        : isQuarantine
                        ? 'bg-rose-900/50 text-rose-300'
                        : 'bg-amber-900/50 text-amber-300'
                    }`}
                  >
                    {isAllow ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                    {entry.action}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
