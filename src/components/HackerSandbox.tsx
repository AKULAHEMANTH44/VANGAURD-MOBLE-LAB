import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  GitBranch,
  Play,
  Radar,
  RotateCcw,
  ShieldCheck,
  Terminal as TerminalIcon,
} from 'lucide-react';
import { INITIAL_PERSISTENCE_ARTIFACTS } from '../data/socData';
import { SANDBOX_PROFILES, SANDBOX_QUICK_ACTIONS } from '../data/sandboxProfiles';
import { AttackChainPlaybook, SANDBOX_ATTACK_CHAINS } from '../data/toolkitData';
import { SandboxPhoneProfile, TargetLayer, TerminalEntry } from '../types/lab';
import { safeDecodeBase64, sanitizePlainInput } from '../utils/security';
import VirtualPhoneStage from './VirtualPhoneStage';
import WifiDeauthRogueSimulator from './WifiDeauthRogueSimulator';

interface HackerSandboxProps {
  onUnlockAchievement?: (achievementId: string) => void;
  isolatedDeviceIds?: string[];
  quarantinedArtifactIds?: string[];
  customDevices?: SandboxPhoneProfile[];
  preferredDeviceId?: string | null;
  preferredLayer?: TargetLayer | null;
}

function cloneProfiles(extra: SandboxPhoneProfile[] = []): Record<string, SandboxPhoneProfile> {
  const map: Record<string, SandboxPhoneProfile> = {};
  for (const profile of [...SANDBOX_PROFILES, ...extra]) {
    map[profile.id] = {
      ...profile,
      apps: profile.apps.map((a) => ({ ...a, permissions: [...a.permissions] })),
      controls: profile.controls.map((c) => ({ ...c })),
    };
  }
  return map;
}

function nowTime(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export default function HackerSandbox({
  onUnlockAchievement,
  isolatedDeviceIds = [],
  quarantinedArtifactIds = [],
  customDevices = [],
  preferredDeviceId = null,
  preferredLayer = null,
}: HackerSandboxProps) {
  const [profilesState, setProfilesState] = useState<Record<string, SandboxPhoneProfile>>(
    () => cloneProfiles(customDevices)
  );
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    preferredDeviceId || SANDBOX_PROFILES[0].id
  );

  useEffect(() => {
    setProfilesState((prev) => {
      const next: Record<string, SandboxPhoneProfile> = {};
      const builtInIds = new Set(SANDBOX_PROFILES.map((p) => p.id));
      for (const [id, prof] of Object.entries(prev)) {
        if (builtInIds.has(id)) {
          next[id] = prof;
        }
      }
      for (const dev of customDevices) {
        next[dev.id] =
          prev[dev.id] ?? {
            ...dev,
            apps: dev.apps.map((a) => ({ ...a, permissions: [...a.permissions] })),
            controls: dev.controls.map((c) => ({ ...c })),
          };
      }
      return next;
    });
  }, [customDevices]);

  useEffect(() => {
    if (preferredDeviceId && (profilesState[preferredDeviceId] || customDevices.some((d) => d.id === preferredDeviceId))) {
      setSelectedProfileId(preferredDeviceId);
    }
  }, [preferredDeviceId, customDevices, profilesState]);

  const [activeLayer, setActiveLayer] = useState<TargetLayer>(preferredLayer ?? 'network');

  useEffect(() => {
    if (preferredLayer) {
      setActiveLayer(preferredLayer);
    }
  }, [preferredLayer]);
  const [commandInput, setCommandInput] = useState('');
  const [lastAlert, setLastAlert] = useState<string | null>(null);
  const [subnetDiscovered, setSubnetDiscovered] = useState<boolean>(true);
  const [terminalLog, setTerminalLog] = useState<TerminalEntry[]>([
    {
      id: 'init-1',
      kind: 'info',
      timestamp: nowTime(),
      text: 'Virtual Subnet 10.0.42.0/24 online. All peer devices are isolated browser sandboxes for ethical hacking practice.',
    },
    {
      id: 'init-2',
      kind: 'info',
      timestamp: nowTime(),
      text: 'Select any virtual peer device, probe its 7 security layers, run an Attack Chain, or type "help".',
    },
  ]);

  const activeProfile = profilesState[selectedProfileId] ?? SANDBOX_PROFILES[0];

  const appendEntries = (entries: Omit<TerminalEntry, 'id' | 'timestamp'>[]) => {
    const stamp = nowTime();
    setTerminalLog((prev) => [
      ...prev.slice(-80),
      ...entries.map((e, i) => ({
        ...e,
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: stamp,
      })),
    ]);
  };

  const discoverVirtualSubnet = () => {
    setSubnetDiscovered(true);
    const peerSummaries = Object.values(profilesState).map((p) => {
      const openCount = p.controls.filter((c) => !c.hardened).length;
      const isolated = isolatedDeviceIds.includes(p.id);
      return {
        kind: isolated || openCount === 0 ? ('defense' as const) : ('finding' as const),
        text: isolated
          ? `[subnet] ${p.mockIp} · ${p.deviceName} · SOC ISOLATED (network containment active)`
          : `[subnet] ${p.mockIp} · ${p.deviceName} · ${openCount}/${p.controls.length} layers exposed`,
      };
    });
    appendEntries([
      { kind: 'command', text: '$ discover --subnet 10.0.42.0/24' },
      ...peerSummaries,
    ]);
  };

  const patchControl = (controlId: string) => {
    setProfilesState((prev) => {
      const target = prev[selectedProfileId];
      const updatedControls = target.controls.map((c) =>
        c.id === controlId ? { ...c, hardened: true } : c
      );
      return {
        ...prev,
        [selectedProfileId]: { ...target, controls: updatedControls },
      };
    });

    const ctrl = activeProfile.controls.find((c) => c.id === controlId);
    if (ctrl) {
      setLastAlert(null);
      appendEntries([
        {
          kind: 'defense',
          text: `[defense] Hardened [${ctrl.layer}] "${ctrl.label}": ${ctrl.hardenedDetail}`,
        },
      ]);
    }
  };

  const patchLayer = (layer: TargetLayer) => {
    setProfilesState((prev) => {
      const target = prev[selectedProfileId];
      return {
        ...prev,
        [selectedProfileId]: {
          ...target,
          controls: target.controls.map((c) =>
            c.layer === layer ? { ...c, hardened: true } : c
          ),
        },
      };
    });
    setLastAlert(null);
    appendEntries([
      {
        kind: 'defense',
        text: `[defense] Hardened all controls in the "${layer}" layer on ${activeProfile.deviceName}.`,
      },
    ]);
  };

  const patchAllControls = () => {
    setProfilesState((prev) => {
      const target = prev[selectedProfileId];
      return {
        ...prev,
        [selectedProfileId]: {
          ...target,
          controls: target.controls.map((c) => ({ ...c, hardened: true })),
        },
      };
    });
    setLastAlert(null);
    appendEntries([
      {
        kind: 'defense',
        text: `[defense] Applied full 7-layer hardening baseline to ${activeProfile.deviceName}. Ethical hacker audit: SECURED.`,
      },
    ]);
  };

  const resetActiveDevice = () => {
    const fresh = [...SANDBOX_PROFILES, ...customDevices].find(
      (p) => p.id === selectedProfileId
    );
    if (!fresh) return;
    setProfilesState((prev) => ({
      ...prev,
      [selectedProfileId]: {
        ...fresh,
        apps: fresh.apps.map((a) => ({ ...a, permissions: [...a.permissions] })),
        controls: fresh.controls.map((c) => ({ ...c })),
      },
    }));
    setLastAlert(null);
    appendEntries([
      {
        kind: 'info',
        text: `[reset] Restored ${fresh.deviceName} to its initial training snapshot.`,
      },
    ]);
  };

  const runAttackChain = (chain: AttackChainPlaybook) => {
    const logs: Omit<TerminalEntry, 'id' | 'timestamp'>[] = [
      { kind: 'command', text: `$ run-playbook --id ${chain.id}` },
      {
        kind: 'info',
        text: `[playbook] Targeting ${activeProfile.deviceName} (${activeProfile.mockIp})`,
      },
    ];

    if (isolatedDeviceIds.includes(activeProfile.id)) {
      setLastAlert(null);
      appendEntries([
        ...logs,
        {
          kind: 'defense',
          text: `[isolated] Host ${activeProfile.deviceName} (${activeProfile.mockIp}) is isolated on 10.0.42.0/24 by Blue-Team SOC Center. Attack chain blocked at network boundary.`,
        },
      ]);
      onUnlockAchievement?.('ach-sandbox-chain');
      return;
    }

    let halted = false;
    for (const step of chain.steps) {
      logs.push({ kind: 'command', text: `$ ${step.command}` });
      const layerControls = activeProfile.controls.filter(
        (c) => c.layer === step.requiredVulnerableLayer
      );
      const isLayerVulnerable = layerControls.some((c) => !c.hardened);

      if (isLayerVulnerable) {
        setActiveLayer(step.requiredVulnerableLayer);
        setLastAlert(step.successOutput);
        logs.push({ kind: 'finding', text: step.successOutput });
      } else {
        halted = true;
        setLastAlert(null);
        logs.push({ kind: 'defense', text: step.blockedOutput });
        break;
      }
    }

    if (halted) {
      logs.push({
        kind: 'defense',
        text: '[verdict] Attack chain neutralized by active security layer controls.',
      });
      onUnlockAchievement?.('ach-sandbox-chain');
    } else {
      logs.push({
        kind: 'finding',
        text: '[verdict] Full simulated attack chain succeeded. Patch any exposed layer below and re-run to break the chain.',
      });
    }

    appendEntries(logs);
  };

  const runSimulatedCommand = (rawCommand: string) => {
    const trimmed = sanitizePlainInput(rawCommand, 200).trim();
    const cmd = trimmed.toLowerCase();
    if (!cmd) return;

    appendEntries([{ kind: 'command', text: `$ ${trimmed}` }]);

    if (cmd === 'help') {
      appendEntries([
        {
          kind: 'info',
          text: 'Probes: discover --subnet | scan --all | capture --traffic | audit --pmf | inspect --apps | dump --storage | check --auth | probe --bridge | audit --os | audit --hardware',
        },
        {
          kind: 'info',
          text: 'Hooks & Blocking: hook --pinning | hook --keystore | block --rogue-ap | patch --all | patch <layer> | reset | whoami | ifconfig | netstat | ps | decode <base64> | clear',
        },
      ]);
      return;
    }

    if (cmd === 'clear') {
      setTerminalLog([]);
      return;
    }

    if (cmd === 'discover --subnet') {
      discoverVirtualSubnet();
      return;
    }

    if (cmd === 'whoami') {
      appendEntries([
        {
          kind: 'info',
          text: 'ethical_auditor (uid=2000 sandbox_lab) — authorized virtual target environment',
        },
      ]);
      return;
    }

    if (cmd === 'ifconfig') {
      appendEntries([
        {
          kind: 'info',
          text: `wlan0: inet ${activeProfile.mockIp} netmask 255.255.255.0 · SSID "${activeProfile.wifiSsid}"`,
        },
      ]);
      return;
    }

    if (cmd === 'netstat') {
      const bridgeOpen = activeProfile.controls.some(
        (c) => c.layer === 'bridge' && !c.hardened
      );
      appendEntries([
        {
          kind: bridgeOpen ? 'finding' : 'defense',
          text: bridgeOpen
            ? `tcp 0 0 ${activeProfile.mockIp}:5555 0.0.0.0:* LISTEN (Simulated ADB Daemon)`
            : 'tcp 0 0 127.0.0.1:443 0.0.0.0:* ESTABLISHED (No exposed external listeners)',
        },
      ]);
      return;
    }

    if (cmd === 'ps' || cmd === 'ls /data/app') {
      appendEntries(
        activeProfile.apps.map((a) => ({
          kind: a.riskFlag === 'Nominal' ? ('info' as const) : ('finding' as const),
          text: `${a.packageId} (${a.name}) · Flag: ${a.riskFlag} · Cleartext: ${a.cleartextStorage}`,
        }))
      );
      return;
    }

    if (cmd.startsWith('decode ')) {
      const decoded = safeDecodeBase64(trimmed.slice(7));
      if (decoded !== null) {
        appendEntries([{ kind: 'info', text: `[decode] Base64 output: ${decoded}` }]);
      } else {
        appendEntries([{ kind: 'error', text: '[decode] Invalid Base64 input.' }]);
      }
      return;
    }

    if (cmd.startsWith('patch ')) {
      const target = cmd.slice(6).trim();
      if (target === '--all' || target === 'all') {
        patchAllControls();
        return;
      }
      const validLayers: TargetLayer[] = [
        'network',
        'app',
        'storage',
        'auth',
        'bridge',
        'os',
        'hardware',
      ];
      if (validLayers.includes(target as TargetLayer)) {
        patchLayer(target as TargetLayer);
        return;
      }
    }

    if (cmd === 'reset' || cmd === 'reset --device') {
      resetActiveDevice();
      return;
    }

    if (cmd === 'hook --pinning' || cmd === 'hook --keystore') {
      if (isolatedDeviceIds.includes(activeProfile.id)) {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[isolated] ${activeProfile.deviceName} is quarantined on 10.0.42.0/24 — runtime debug session detached.`,
          },
        ]);
        return;
      }

      const bridgeOpen = activeProfile.controls.some((c) => c.layer === 'bridge' && !c.hardened);
      const hwHardened = activeProfile.controls.every((c) => c.layer !== 'hardware' || c.hardened);

      if (cmd === 'hook --pinning') {
        const netOpen = activeProfile.controls.some((c) => c.layer === 'network' && !c.hardened);
        setActiveLayer('network');
        if (netOpen || (bridgeOpen && !hwHardened)) {
          const msg =
            '[frida:pinning] Simulated TrustManager hook bypassed unhardened transport/attestation boundary.';
          setLastAlert(msg);
          appendEntries([
            { kind: 'finding', text: msg },
            {
              kind: 'info',
              text: '[remediation] Harden Network SPKI pinning + Hardware Attestation to terminate runtime SSL hooks.',
            },
          ]);
        } else {
          setLastAlert(null);
          appendEntries([
            {
              kind: 'defense',
              text: '[blocked:frida] Hardware Attestation & Dual SPKI Pinning detected instrumentation and aborted TLS handshake.',
            },
          ]);
          onUnlockAchievement?.('ach-sandbox-chain');
        }
        return;
      }

      const stoOpen = activeProfile.controls.some((c) => c.layer === 'storage' && !c.hardened);
      const authOpen = activeProfile.controls.some((c) => c.layer === 'auth' && !c.hardened);
      setActiveLayer('storage');
      if (stoOpen || authOpen || !hwHardened) {
        const msg =
          '[frida:keystore] Simulated CryptoObject / preference hook extracted unhardened session secret.';
        setLastAlert(msg);
        appendEntries([
          { kind: 'finding', text: msg },
          {
            kind: 'info',
            text: '[remediation] Enforce Hardware Keystore AES-256-GCM + Biometric CryptoObject + Locked Bootloader.',
          },
        ]);
      } else {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: '[blocked:frida] Non-exportable TEE/StrongBox keys & biometric binding prevented memory extraction.',
          },
        ]);
        onUnlockAchievement?.('ach-sandbox-chain');
      }
      return;
    }

    if (cmd === 'audit --pmf') {
      if (isolatedDeviceIds.includes(activeProfile.id)) {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[isolated:wifi] ${activeProfile.deviceName} is quarantined on 10.0.42.0/24 — radio interface dissociated.`,
          },
        ]);
        return;
      }

      const netOpen = activeProfile.controls.some((c) => c.layer === 'network' && !c.hardened);
      setActiveLayer('network');
      if (netOpen) {
        const msg = `[wifi:pmf] SSID "${activeProfile.wifiSsid}" lacks 802.11w PMF, per-SSID MAC randomization, or DoT DNS sinkhole.`;
        setLastAlert(msg);
        appendEntries([
          { kind: 'finding', text: msg },
          {
            kind: 'info',
            text: '[remediation] Run "block --rogue-ap" or "patch network" to enforce WPA3-SAE PMF, WIDS quarantine, and DNS sinkholing.',
          },
        ]);
      } else {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[wifi:pmf] SSID "${activeProfile.wifiSsid}" enforces WPA3-SAE + 802.11w PMF, randomized MAC, and DoT DNS sinkhole. Forged deauth frames dropped.`,
          },
        ]);
      }
      return;
    }

    if (cmd === 'block --rogue-ap') {
      if (isolatedDeviceIds.includes(activeProfile.id)) {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[isolated:wids] ${activeProfile.deviceName} is already quarantined on 10.0.42.0/24 by Blue-Team SOC Center.`,
          },
        ]);
        return;
      }

      patchLayer('network');
      appendEntries([
        {
          kind: 'defense',
          text: `[wids:blocked] Enforced WIDS rogue-BSSID quarantine, 802.11w PMF deauth protection, AP client isolation, and DNS sinkhole on "${activeProfile.wifiSsid}".`,
        },
      ]);
      return;
    }

    if (cmd === 'scan --all') {
      if (isolatedDeviceIds.includes(activeProfile.id)) {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[isolated] ${activeProfile.deviceName} (${activeProfile.mockIp}) is quarantined on 10.0.42.0/24 by Blue-Team SOC Center. Remote attack surface unreachable.`,
          },
        ]);
        return;
      }
      const exposed = activeProfile.controls.filter((c) => !c.hardened);
      if (exposed.length === 0) {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[scan] ${activeProfile.deviceName} (${activeProfile.mockIp}): 0 / ${activeProfile.controls.length} layers exposed. Verdict: Zero-Trust Secured.`,
          },
        ]);
      } else {
        setActiveLayer(exposed[0].layer);
        setLastAlert(exposed[0].vulnerableDetail);
        appendEntries([
          {
            kind: 'info',
            text: `[scan] Target ${activeProfile.deviceName} (${activeProfile.mockIp}) · ${activeProfile.osBuild}`,
          },
          ...exposed.map((c) => ({
            kind: 'finding' as const,
            text: `[exposed:${c.layer}] ${c.label} — ${c.vulnerableDetail}`,
          })),
        ]);
      }
      return;
    }

    const layerMap: Record<string, TargetLayer> = {
      'capture --traffic': 'network',
      'inspect --apps': 'app',
      'dump --storage': 'storage',
      'check --auth': 'auth',
      'probe --bridge': 'bridge',
      'audit --os': 'os',
      'audit --hardware': 'hardware',
    };

    const matchedLayer = layerMap[cmd];
    if (matchedLayer) {
      if (isolatedDeviceIds.includes(activeProfile.id)) {
        setActiveLayer(matchedLayer);
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[isolated:${matchedLayer}] Host quarantined on 10.0.42.0/24 by Blue-Team SOC Center — restore host in SOC Center to resume remote probes.`,
          },
        ]);
        return;
      }
      setActiveLayer(matchedLayer);
      const controlsInLayer = activeProfile.controls.filter((c) => c.layer === matchedLayer);
      const exposedInLayer = controlsInLayer.filter((c) => !c.hardened);

      if (matchedLayer === 'app') {
        const riskyApps = activeProfile.apps.filter((a) => a.riskFlag !== 'Nominal');
        if (riskyApps.length > 0 && exposedInLayer.length > 0) {
          appendEntries(
            riskyApps.map((app) => ({
              kind: 'finding' as const,
              text: `[app] ${app.name} (${app.packageId}) · Flag: ${app.riskFlag} · Permissions: ${app.permissions.join(', ')}`,
            }))
          );
        }
      }

      if (exposedInLayer.length > 0) {
        setLastAlert(exposedInLayer[0].vulnerableDetail);
        appendEntries(
          exposedInLayer.map((c) => ({
            kind: 'finding' as const,
            text: `[vulnerable:${matchedLayer}] ${c.label}: ${c.vulnerableDetail}`,
          }))
        );
      } else {
        setLastAlert(null);
        appendEntries([
          {
            kind: 'defense',
            text: `[blocked:${matchedLayer}] Simulated probe returned zero exploitable openings — layer is hardened.`,
          },
        ]);
      }
      return;
    }

    appendEntries([
      {
        kind: 'error',
        text: `Unknown command "${trimmed}". Type "help" or click an operator action button.`,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    runSimulatedCommand(commandInput);
    setCommandInput('');
  };

  const exposedCount = useMemo(
    () => activeProfile.controls.filter((c) => !c.hardened).length,
    [activeProfile]
  );

  return (
    <section id="sandbox" className="space-y-8">
      {/* Header + Virtual Subnet Discovery */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Operator Sandbox · Virtual Lab Subnet 10.0.42.0/24
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Probe Virtual Peer Phones Across All 7 Security Layers
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Discover simulated peer handsets on the isolated training subnet, test multi-step
            attack chains across all seven layers, and compare vulnerable builds against a
            Zero-Trust hardened device.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={discoverVirtualSubnet}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Radar className="h-4 w-4" />
            Scan Virtual Subnet
          </button>
          <button
            type="button"
            onClick={() => {
              const report = {
                generatedAt: new Date().toISOString(),
                mode: '100% Local Sandbox Pentest Report',
                targetDevice: activeProfile.deviceName,
                mockIp: activeProfile.mockIp,
                osBuild: activeProfile.osBuild,
                socIsolated: isolatedDeviceIds.includes(activeProfile.id),
                exposedControlCount: exposedCount,
                controls: activeProfile.controls,
                installedApps: activeProfile.apps,
                recentTerminalTranscript: terminalLog.slice(-25),
              };
              const blob = new Blob([JSON.stringify(report, null, 2)], {
                type: 'application/json;charset=utf-8',
              });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `vanguard-pentest-${activeProfile.id}-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
              appendEntries([
                {
                  kind: 'info',
                  text: `[report] Exported local pentest report JSON for ${activeProfile.deviceName}.`,
                },
              ]);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export Pentest Report
          </button>
        </div>
      </div>

      {/* Virtual Peer Subnet Roster (4 Mock Phones) */}
      {subnetDiscovered && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.values(profilesState).map((peer) => {
            const openLayers = peer.controls.filter((c) => !c.hardened).length;
            const selected = peer.id === selectedProfileId;
            const isolated = isolatedDeviceIds.includes(peer.id);
            return (
              <button
                key={peer.id}
                type="button"
                onClick={() => {
                  setSelectedProfileId(peer.id);
                  setLastAlert(null);
                  appendEntries([
                    {
                      kind: 'info',
                      text: isolated
                        ? `[target] Switched to ${peer.deviceName} (${peer.mockIp}) — SOC Isolated on 10.0.42.0/24.`
                        : `[target] Switched to ${peer.deviceName} (${peer.mockIp}) — ${openLayers}/${peer.controls.length} layers exposed.`,
                    },
                  ]);
                }}
                className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  selected
                    ? 'border-sky-500/80 bg-[#162032]'
                    : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono tabular-nums text-sky-400">{peer.mockIp}</span>
                  {isolated ? (
                    <span className="inline-flex items-center gap-1 text-sky-300 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      SOC Isolated
                    </span>
                  ) : openLayers === 0 ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Secured
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-400 font-medium font-mono tabular-nums">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {openLayers} exposed
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-100 truncate">
                  {peer.deviceName.split(' (')[0]}
                </p>
                <p className="mt-0.5 text-xs text-slate-400 truncate">{peer.osBuild}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Multi-Step Attack Chain Playbooks */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-sky-400" />
            Multi-Step Attack Chain Playbooks
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Run chained attack simulations against the selected virtual peer—hardening any single
            layer in the chain stops the attack.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SANDBOX_ATTACK_CHAINS.map((chain) => (
            <div
              key={chain.id}
              className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-xs font-mono text-sky-400">
                  {chain.tier} Tier · {chain.steps.length} stages
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-100">{chain.name}</p>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  {chain.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => runAttackChain(chain)}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-100 hover:border-sky-500/70 transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-sky-400" />
                Run Attack Chain
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Wi-Fi Deauthentication & Rogue AP Simulation Module */}
      <WifiDeauthRogueSimulator
        key={activeProfile.id}
        deviceName={activeProfile.deviceName}
        initialSsid={activeProfile.wifiSsid}
        initialHardened={activeProfile.controls.every(
          (c) => c.layer !== 'network' || c.hardened
        )}
        isIsolated={isolatedDeviceIds.includes(activeProfile.id)}
        onSyncHardened={(hardened) => {
          if (hardened) patchLayer('network');
        }}
        onLogEvent={(kind, text) => appendEntries([{ kind, text }])}
      />

      {/* Main Two-Zone Stage + Operator Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          <VirtualPhoneStage
            deviceName={activeProfile.deviceName}
            osLabel={activeProfile.osBuild}
            wifiLabel={activeProfile.wifiSsid}
            mockIp={activeProfile.mockIp}
            activeLayer={activeLayer}
            onSelectLayer={setActiveLayer}
            controls={activeProfile.controls}
            diagramType={activeLayer === 'network' ? 'network' : 'architecture'}
            simulatedAlert={lastAlert}
          />

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Simulated Installed Packages
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Inspect permissions and local cleartext token storage flags
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {activeProfile.apps.length} packages
              </span>
            </div>

            <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
              {activeProfile.apps.map((app) => {
                const isQuarantined = INITIAL_PERSISTENCE_ARTIFACTS.some(
                  (art) =>
                    art.deviceId === activeProfile.id &&
                    art.packageId === app.packageId &&
                    quarantinedArtifactIds.includes(art.id)
                );
                return (
                  <div
                    key={app.packageId}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-100">
                        {app.name}{' '}
                        <span className="font-mono text-xs text-slate-500">· {app.packageId}</span>
                      </p>
                      <p className="mt-1 text-xs font-mono text-slate-400">
                        {app.permissions.join(' · ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs shrink-0">
                      {app.cleartextStorage && !isQuarantined && (
                        <span className="text-amber-400 font-medium">Cleartext Tokens</span>
                      )}
                      {isQuarantined ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          SOC Quarantined
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            app.riskFlag === 'Nominal' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {app.riskFlag === 'Nominal' ? (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          {app.riskFlag}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Operator Workbench + Interactive Terminal + All 7 Layer Patch Controls */}
        <div className="xl:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-100">7-Layer Operator Probes</h3>
              <button
                type="button"
                onClick={resetActiveDevice}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Device
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              {activeProfile.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SANDBOX_QUICK_ACTIONS.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => runSimulatedCommand(action.command)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    action.kind === 'defensive'
                      ? 'sm:col-span-2 border-emerald-500/40 bg-emerald-950/30 text-emerald-200 hover:bg-emerald-950/50'
                      : 'border-slate-700 bg-[#0B1120] text-slate-100 hover:border-sky-500/60'
                  }`}
                >
                  <span className="truncate">{action.label}</span>
                  {action.kind === 'defensive' ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#070B14] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#111827]">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-200">
                <TerminalIcon className="h-3.5 w-3.5 text-sky-400" />
                Sandbox Terminal
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {exposedCount} exposed
              </span>
            </div>

            <div
              className="h-72 overflow-y-auto p-4 font-mono text-xs space-y-2"
              aria-live="polite"
            >
              {terminalLog.map((entry) => {
                let color = 'text-slate-300';
                if (entry.kind === 'command') color = 'text-sky-300 font-medium';
                if (entry.kind === 'finding') color = 'text-amber-300';
                if (entry.kind === 'defense') color = 'text-emerald-300';
                if (entry.kind === 'error') color = 'text-rose-400';

                return (
                  <div key={entry.id} className={`leading-relaxed break-words ${color}`}>
                    <span className="text-slate-600 mr-2 tabular-nums">[{entry.timestamp}]</span>
                    {entry.text}
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-slate-800 bg-[#0B1120] px-3 py-2.5"
            >
              <span className="font-mono text-xs text-sky-400 shrink-0">$</span>
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(sanitizePlainInput(e.target.value, 200))}
                placeholder="Type command (e.g. dump --storage, help)..."
                aria-label="Simulated sandbox command input"
                className="w-full bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Run
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h3 className="text-base font-semibold text-slate-100">
              All 7 Layer Security Controls
            </h3>
            <div className="space-y-2">
              {activeProfile.controls.map((ctrl) => (
                <div
                  key={ctrl.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-200 truncate">
                      <span className="font-mono text-sky-400 mr-1.5">[{ctrl.layer}]</span>
                      {ctrl.label}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {ctrl.hardened ? ctrl.hardenedDetail : ctrl.vulnerableDetail}
                    </p>
                  </div>
                  {ctrl.hardened ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 shrink-0">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Secured
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => patchControl(ctrl.id)}
                      className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Apply Fix
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
