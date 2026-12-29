import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';

export interface WifiSimFrame {
  id: string;
  timestamp: string;
  tag: string;
  kind: 'info' | 'attack' | 'blocked';
  detail: string;
}

interface WifiDeauthRogueSimulatorProps {
  deviceName?: string;
  initialSsid?: string;
  initialHardened?: boolean;
  isIsolated?: boolean;
  onSyncHardened?: (hardened: boolean) => void;
  onLogEvent?: (kind: 'info' | 'finding' | 'defense', text: string) => void;
}

type AssocState =
  | 'connected-safe'
  | 'deauthenticated'
  | 'hijacked-rogue'
  | 'blocked-protected'
  | 'soc-isolated';

function frameTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

export default function WifiDeauthRogueSimulator({
  deviceName = 'Lab Mobile Handset',
  initialSsid = 'Corp_Vanguard_5G',
  initialHardened = false,
  isIsolated = false,
  onSyncHardened,
  onLogEvent,
}: WifiDeauthRogueSimulatorProps) {
  const [pmfEnabled, setPmfEnabled] = useState<boolean>(initialHardened);
  const [widsEnabled, setWidsEnabled] = useState<boolean>(initialHardened);
  const [autoJoinBlocked, setAutoJoinBlocked] = useState<boolean>(initialHardened);
  const [rogueActive, setRogueActive] = useState<boolean>(false);
  const [assocState, setAssocState] = useState<AssocState>(() =>
    isIsolated ? 'soc-isolated' : 'connected-safe'
  );
  const [connectedSsid, setConnectedSsid] = useState<string>(initialSsid);
  const [frames, setFrames] = useState<WifiSimFrame[]>(() => [
    {
      id: 'init-beacon',
      timestamp: frameTime(),
      tag: 'BEACON',
      kind: 'info',
      detail: `Associated to ${initialSsid} (00:25:9C:11:40:A2 · Ch 36). Ready for 802.11 deauth & rogue AP drill.`,
    },
  ]);

  useEffect(() => {
    if (isIsolated) {
      setAssocState('soc-isolated');
      return;
    }
    if (initialHardened) {
      setPmfEnabled(true);
      setWidsEnabled(true);
      setAutoJoinBlocked(true);
      setAssocState('connected-safe');
      setConnectedSsid(
        initialSsid.toLowerCase().includes('cafe') ? 'Corp_Vanguard_5G' : initialSsid
      );
    }
  }, [initialHardened, isIsolated, initialSsid]);

  const appendFrame = (
    tag: string,
    kind: WifiSimFrame['kind'],
    detail: string,
    sandboxKind?: 'info' | 'finding' | 'defense'
  ) => {
    setFrames((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: frameTime(),
        tag,
        kind,
        detail,
      },
      ...prev.slice(0, 14),
    ]);
    if (sandboxKind) {
      onLogEvent?.(sandboxKind, `[wifi-sim:${tag.toLowerCase()}] ${detail}`);
    }
  };

  const toggleDefense = (key: 'pmf' | 'wids' | 'autojoin') => {
    if (isIsolated) return;
    const nextPmf = key === 'pmf' ? !pmfEnabled : pmfEnabled;
    const nextWids = key === 'wids' ? !widsEnabled : widsEnabled;
    const nextAuto = key === 'autojoin' ? !autoJoinBlocked : autoJoinBlocked;

    setPmfEnabled(nextPmf);
    setWidsEnabled(nextWids);
    setAutoJoinBlocked(nextAuto);

    const allOn = nextPmf && nextWids && nextAuto;
    onSyncHardened?.(allOn);

    if (key === 'wids' && nextWids && rogueActive && assocState === 'hijacked-rogue') {
      setAssocState('blocked-protected');
      setConnectedSsid('Corp_Vanguard_5G');
      appendFrame(
        'WIDS-CONTAIN',
        'blocked',
        'WIDS blacklisted spoofed BSSID DE:AD:BE:EF:42:99 and restored trusted association.',
        'defense'
      );
    } else if (key === 'pmf' && nextPmf && assocState === 'deauthenticated') {
      setAssocState('connected-safe');
      setConnectedSsid('Corp_Vanguard_5G');
      appendFrame(
        '802.11w-PMF',
        'blocked',
        'Mandatory PMF + WPA3-SAE enabled; unauthenticated management frames now dropped.',
        'defense'
      );
    }
  };

  const enforceFullStack = () => {
    if (isIsolated) return;
    setPmfEnabled(true);
    setWidsEnabled(true);
    setAutoJoinBlocked(true);
    setAssocState('blocked-protected');
    setConnectedSsid('Corp_Vanguard_5G');
    onSyncHardened?.(true);
    appendFrame(
      'ZERO-TRUST-WLAN',
      'blocked',
      'Enforced WPA3-SAE + 802.11w PMF, WIDS Rogue-BSSID Quarantine, and Per-SSID MAC Randomization.',
      'defense'
    );
  };

  const launchDeauthFlood = () => {
    if (isIsolated) {
      appendFrame(
        'SOC-ISOLATED',
        'blocked',
        `${deviceName} radio interface is quarantined by SOC containment; deauth frames ignored.`,
        'defense'
      );
      return;
    }

    if (pmfEnabled) {
      setAssocState('blocked-protected');
      appendFrame(
        'PMF-DROP',
        'blocked',
        '64 forged Reason=7 Deauth frames failed AES-CMAC/BIP MIC verification and were silently dropped.',
        'defense'
      );
      return;
    }

    if (rogueActive && !widsEnabled && !autoJoinBlocked) {
      setAssocState('hijacked-rogue');
      setConnectedSsid('Corp_Vanguard_5G [EVIL TWIN]');
      appendFrame(
        'DEAUTH+HIJACK',
        'attack',
        'Legacy WPA2 dropped client on forged Reason=7 flood -> auto-roamed onto -34 dBm Evil-Twin BSSID DE:AD:BE:EF:42:99!',
        'finding'
      );
    } else if (rogueActive && widsEnabled) {
      setAssocState('deauthenticated');
      appendFrame(
        'DEAUTH+WIDS',
        'attack',
        'Client disconnected due to missing 802.11w PMF, but WIDS blocked fallback to the spoofed Evil-Twin BSSID.',
        'finding'
      );
    } else {
      setAssocState('deauthenticated');
      appendFrame(
        'DEAUTH-FLOOD',
        'attack',
        '64 unauthenticated 802.11 Reason=7 frames forced temporary disassociation (PMF disabled).',
        'finding'
      );
    }
  };

  const broadcastRogueAp = () => {
    if (isIsolated) {
      appendFrame(
        'SOC-ISOLATED',
        'blocked',
        'Host quarantined on 10.0.42.0/24; rogue beacon ignored.',
        'defense'
      );
      return;
    }
    const nextRogue = !rogueActive;
    setRogueActive(nextRogue);
    if (!nextRogue) {
      if (assocState === 'hijacked-rogue') {
        setAssocState('connected-safe');
        setConnectedSsid('Corp_Vanguard_5G');
      }
      appendFrame('ROGUE-OFF', 'info', 'Evil-Twin AP DE:AD:BE:EF:42:99 powered down.', 'info');
      return;
    }

    if (widsEnabled) {
      setAssocState('blocked-protected');
      appendFrame(
        'WIDS-BLOCK',
        'blocked',
        'Detected stronger -34 dBm spoofed BSSID DE:AD:BE:EF:42:99; WIDS quarantined rogue AP before association.',
        'defense'
      );
    } else if (!autoJoinBlocked && assocState === 'deauthenticated') {
      setAssocState('hijacked-rogue');
      setConnectedSsid('Corp_Vanguard_5G [EVIL TWIN]');
      appendFrame(
        'EVIL-TWIN-MITM',
        'attack',
        'Disassociated handset auto-joined -34 dBm Evil Twin; captive portal & MitM gateway active.',
        'finding'
      );
    } else {
      appendFrame(
        'ROGUE-BEACON',
        'attack',
        'Evil-Twin AP DE:AD:BE:EF:42:99 broadcasting at -34 dBm on Ch 36. Enable WIDS or PMF before deauth strikes.',
        'finding'
      );
    }
  };

  const testAutoJoinOpenWifi = () => {
    if (isIsolated) return;
    if (autoJoinBlocked || widsEnabled) {
      setAssocState('blocked-protected');
      appendFrame(
        'OPEN-AP-BLOCKED',
        'blocked',
        'Blocked automatic join to open SSID "Cafe_Free_Guest"; randomized per-SSID MAC masked probe history.',
        'defense'
      );
    } else {
      setAssocState('hijacked-rogue');
      setConnectedSsid('Cafe_Free_Guest (Open MitM)');
      appendFrame(
        'AUTOJOIN-EXPOSED',
        'attack',
        'Handset leaked static MAC in probe frame and auto-associated to unencrypted "Cafe_Free_Guest"!',
        'finding'
      );
    }
  };

  const resetRadio = () => {
    setRogueActive(false);
    setAssocState(isIsolated ? 'soc-isolated' : 'connected-safe');
    setConnectedSsid('Corp_Vanguard_5G');
    appendFrame(
      'RADIO-RESET',
      'info',
      'Wireless radio state reset to baseline association on Corp_Vanguard_5G.',
      'info'
    );
  };

  const statusMeta = (() => {
    switch (assocState) {
      case 'soc-isolated':
        return {
          label: 'SOC Quarantined (Radio Dissociated)',
          style: 'border-sky-500/40 bg-sky-950/20 text-sky-200',
          icon: ShieldCheck,
        };
      case 'hijacked-rogue':
        return {
          label: 'COMPROMISED — Associated to Rogue / Open AP',
          style: 'border-rose-500/50 bg-rose-950/25 text-rose-200',
          icon: ShieldAlert,
        };
      case 'deauthenticated':
        return {
          label: 'DISCONNECTED — Forged 802.11 Deauth Flood',
          style: 'border-amber-500/50 bg-amber-950/25 text-amber-200',
          icon: WifiOff,
        };
      case 'blocked-protected':
        return {
          label: 'PROTECTED — Attack Blocked by PMF / WIDS',
          style: 'border-emerald-500/45 bg-emerald-950/25 text-emerald-200',
          icon: ShieldCheck,
        };
      default:
        return {
          label: 'Associated to Legitimate AP',
          style: 'border-slate-700 bg-[#0B1120] text-slate-200',
          icon: Wifi,
        };
    }
  })();

  const StatusIcon = statusMeta.icon;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <p className="text-xs font-mono text-sky-400">
            Interactive RF &amp; 802.11 Simulation · Zero-API Local Lab
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-100">
            Wi-Fi Deauthentication &amp; Rogue Access Point Simulator
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Fire simulated 802.11 Reason=7 deauth floods or broadcast a stronger Evil-Twin AP against{' '}
            <span className="text-slate-200 font-medium">{deviceName}</span>, then enforce PMF,
            WIDS, and auto-join blocking to contain the breach.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={enforceFullStack}
            disabled={isIsolated}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Enforce Full Wi-Fi Shield
          </button>
          <button
            type="button"
            onClick={resetRadio}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Radio
          </button>
        </div>
      </div>

      {/* Live Radio Association Status */}
      <div className={`rounded-lg border p-3.5 flex flex-wrap items-center justify-between gap-3 ${statusMeta.style}`}>
        <div className="flex items-center gap-2.5 text-xs font-semibold">
          <StatusIcon className="h-4 w-4 shrink-0" />
          <span>{statusMeta.label}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
          <span>SSID: {connectedSsid}</span>
          <span>MAC: {autoJoinBlocked ? 'Randomized (LAA)' : 'Static OUI'}</span>
        </div>
      </div>

      {/* Defense Guardrail Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {[
          {
            id: 'pmf' as const,
            label: 'WPA3-SAE + 802.11w PMF',
            active: pmfEnabled,
            detail: pmfEnabled ? 'Deauth MIC verified' : 'PMF disabled (WPA2)',
          },
          {
            id: 'wids' as const,
            label: 'WIDS Rogue-AP Blocking',
            active: widsEnabled,
            detail: widsEnabled ? 'Quarantines Evil Twins' : 'No BSSID validation',
          },
          {
            id: 'autojoin' as const,
            label: 'Open-AP Block & Random MAC',
            active: autoJoinBlocked,
            detail: autoJoinBlocked ? 'Auto-join denied' : 'Open hotspots trusted',
          },
        ].map((ctrl) => (
          <button
            key={ctrl.id}
            type="button"
            disabled={isIsolated}
            onClick={() => toggleDefense(ctrl.id)}
            className={`text-left rounded-lg border p-3 transition-colors cursor-pointer disabled:opacity-60 ${
              ctrl.active
                ? 'border-emerald-500/45 bg-emerald-950/20 text-emerald-100'
                : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span>{ctrl.label}</span>
              <span className={ctrl.active ? 'text-emerald-400' : 'text-rose-400'}>
                {ctrl.active ? 'Active' : 'Off'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">{ctrl.detail}</p>
          </button>
        ))}
      </div>

      {/* Simulated Spectrum & Attack Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 space-y-2.5">
          <p className="text-xs font-medium text-slate-400">
            Simulated 2.4 / 5 GHz BSSID Spectrum &amp; Attack Controls
          </p>

          <div className="space-y-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-100">Corp_Vanguard_5G</p>
                <p className="font-mono text-[11px] text-slate-400">
                  BSSID 00:25:9C:11:40:A2 · Ch 36 · -48 dBm
                </p>
              </div>
              <span className={pmfEnabled ? 'text-emerald-400 font-medium' : 'text-amber-300 font-medium'}>
                {pmfEnabled ? 'WPA3 + PMF' : 'WPA2 (No PMF)'}
              </span>
            </div>

            <div
              className={`rounded-lg border p-3 flex items-center justify-between gap-2 ${
                rogueActive
                  ? widsEnabled
                    ? 'border-emerald-500/40 bg-emerald-950/15'
                    : 'border-rose-500/45 bg-rose-950/20'
                  : 'border-slate-800 bg-[#0B1120] opacity-75'
              }`}
            >
              <div>
                <p className="font-semibold text-slate-100">Corp_Vanguard_5G [EVIL TWIN]</p>
                <p className="font-mono text-[11px] text-slate-400">
                  BSSID DE:AD:BE:EF:42:99 · Ch 36 · -34 dBm
                </p>
              </div>
              <span
                className={`font-medium ${
                  !rogueActive
                    ? 'text-slate-500'
                    : widsEnabled
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {!rogueActive ? 'Offline' : widsEnabled ? 'WIDS Blocked' : 'Spoofing Active'}
              </span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-100">Cafe_Free_Guest</p>
                <p className="font-mono text-[11px] text-slate-400">
                  BSSID 44:91:60:88:12:04 · Ch 6 · -52 dBm · OPEN
                </p>
              </div>
              <span className={autoJoinBlocked ? 'text-emerald-400 font-medium' : 'text-amber-300 font-medium'}>
                {autoJoinBlocked ? 'Auto-Join Blocked' : 'Auto-Join Risk'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={launchDeauthFlood}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-950/20 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              Launch 802.11 Deauth Flood
            </button>
            <button
              type="button"
              onClick={broadcastRogueAp}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/45 bg-rose-950/20 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="h-3.5 w-3.5 text-rose-400" />
              {rogueActive ? 'Stop Evil-Twin AP' : 'Broadcast Evil-Twin AP'}
            </button>
            <button
              type="button"
              onClick={testAutoJoinOpenWifi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-sky-400" />
              Probe Open-AP Auto-Join
            </button>
          </div>
        </div>

        {/* Live 802.11 Management Frame Trace */}
        <div className="lg:col-span-6 rounded-lg border border-slate-800 bg-[#070B14] overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-slate-800 bg-[#0B1120] flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">Live 802.11 Frame &amp; WIDS Trace</span>
            <span className="font-mono tabular-nums text-slate-500">{frames.length} frames</span>
          </div>
          <div className="h-52 overflow-y-auto p-3 font-mono text-xs space-y-2" aria-live="polite">
            {frames.map((fr) => (
              <div
                key={fr.id}
                className={`leading-relaxed break-words ${
                  fr.kind === 'blocked'
                    ? 'text-emerald-300'
                    : fr.kind === 'attack'
                    ? 'text-amber-300'
                    : 'text-slate-300'
                }`}
              >
                <span className="text-slate-600 tabular-nums mr-1.5">[{fr.timestamp}]</span>
                <span className="text-sky-400 font-semibold mr-1.5">[{fr.tag}]</span>
                {fr.detail}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
