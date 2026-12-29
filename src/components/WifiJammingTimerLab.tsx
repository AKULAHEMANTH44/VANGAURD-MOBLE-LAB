import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Play,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  Zap,
} from 'lucide-react';
import { sanitizePlainInput } from '../utils/security';

interface WifiJammingTimerLabProps {
  onStudyLayer?: (layer: 'network') => void;
}

export default function WifiJammingTimerLab({ onStudyLayer }: WifiJammingTimerLabProps) {
  const [targetSsid, setTargetSsid] = useState<string>('Cafe_Free_Guest_5G');
  const [durationSec, setDurationSec] = useState<number>(45);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [isJammingActive, setIsJammingActive] = useState<boolean>(false);
  const [autoRecovery, setAutoRecovery] = useState<boolean>(true);
  const [jammingLogs, setJammingLogs] = useState<string[]>([
    '[*] Vanguard Wireless Jamming & Time-Bound Breakdown Module initialized.',
    '[*] Select target SSID, duration, and initiate timed breakdown simulation.',
  ]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isJammingActive && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            setIsJammingActive(false);
            setJammingLogs((l) => [
              `[+] Timed breakdown session completed successfully.`,
              `[+] WPA3-PMF protection & auto-reconnect recovered stable session on ${targetSsid}.`,
              ...l,
            ]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isJammingActive, secondsRemaining, targetSsid]);

  const handleStartJamming = () => {
    setSecondsRemaining(durationSec);
    setIsJammingActive(true);
    const timestamp = new Date().toLocaleTimeString();
    setJammingLogs([
      `[${timestamp}] [!] INITIATING TIME-BOUND BREAKDOWN: Target SSID "${targetSsid}" for ${durationSec}s.`,
      `[${timestamp}] [!] Broadcasting forged 802.11 deauthentication frames (Reason code 7: Class 3 frame from non-associated STA).`,
      `[${timestamp}] [!] Client association table dropped. Local gateway heartbeat lost.`,
      `[${timestamp}] [*] Countdown active — monitoring wireless breakdown and recovery...`,
    ]);
  };

  const handleAbort = () => {
    setIsJammingActive(false);
    setSecondsRemaining(0);
    const timestamp = new Date().toLocaleTimeString();
    setJammingLogs((l) => [
      `[${timestamp}] [✓] Jamming session manually aborted by operator. Wireless channels restored.`,
      ...l,
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Wi-Fi Time-Bound Temporary Breakdown &amp; Jamming Simulator
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Simulate authorized time-bounded wireless jamming and deauthentication breakdowns with automated recovery safeguards.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold font-mono tabular-nums px-3 py-1 rounded-lg border ${
                isJammingActive
                  ? 'border-amber-500/40 bg-amber-950/20 text-amber-300 animate-pulse'
                  : 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400'
              }`}
            >
              <Radio className="h-4 w-4" />
              {isJammingActive ? `Jamming Active (${secondsRemaining}s remaining)` : 'Channels Stable'}
            </span>
          </div>
        </div>

        {/* Configuration Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Target Wireless SSID</label>
            <input
              type="text"
              value={targetSsid}
              onChange={(e) => setTargetSsid(sanitizePlainInput(e.target.value, 64))}
              disabled={isJammingActive}
              className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Breakdown Duration</label>
            <div className="grid grid-cols-3 gap-2">
              {[30, 45, 60].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setDurationSec(sec)}
                  disabled={isJammingActive}
                  className={`rounded-lg border px-3 py-2.5 text-center text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                    durationSec === sec
                      ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                      : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Automatic Recovery Guard</label>
            <button
              type="button"
              onClick={() => setAutoRecovery((prev) => !prev)}
              disabled={isJammingActive}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                autoRecovery
                  ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-100'
                  : 'border-slate-800 bg-[#0B1120] text-slate-300'
              }`}
            >
              <div className="font-semibold">{autoRecovery ? 'Auto-Reconnect Enabled' : 'Manual Recovery Only'}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Restores link post-countdown</div>
            </button>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Safety Note: Jamming simulation operates 100% locally on virtual mock radio channels (`10.0.42.0/24`).
          </div>

          <div className="flex items-center gap-2">
            {isJammingActive ? (
              <button
                type="button"
                onClick={handleAbort}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500 transition-colors cursor-pointer"
              >
                Abort &amp; Restore Channels
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartJamming}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-medium text-white hover:bg-amber-500 transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Start Timed Wireless Breakdown ({durationSec}s)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Telemetry & Console Log */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-100">Wireless Telemetry &amp; Packet Loss</h3>
            <span className="text-xs font-mono text-sky-400">{isJammingActive ? '100% Drop Rate' : '0% Drop Rate'}</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">TARGET ACCESS POINT:</span>
              <span className="text-slate-200 font-semibold">{targetSsid}</span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">REMAINING BREAKDOWN DURATION:</span>
              <span className="text-amber-300 font-semibold text-sm">{secondsRemaining} seconds</span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">MITIGATION STATUS:</span>
              <span className="text-emerald-400">
                {autoRecovery ? 'WPA3-PMF Protection Armed (Auto-Recovers)' : 'Requires Manual Intervention'}
              </span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">Jamming Execution Log</h3>
            <p className="text-xs text-slate-400 mt-1">Real-time trace of wireless state evaluation.</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 font-mono text-xs space-y-1.5 max-h-60 overflow-y-auto">
            {jammingLogs.map((log, idx) => (
              <div
                key={idx}
                className={
                  log.includes('[!]') || log.includes('BREAKDOWN')
                    ? 'text-amber-300'
                    : log.includes('[✓]') || log.includes('[+]')
                    ? 'text-emerald-400'
                    : 'text-slate-300'
                }
              >
                {log}
              </div>
            ))}
          </div>

          {onStudyLayer && (
            <button
              type="button"
              onClick={() => onStudyLayer('network')}
              className="w-full rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              Study Wireless Defense Modules
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
