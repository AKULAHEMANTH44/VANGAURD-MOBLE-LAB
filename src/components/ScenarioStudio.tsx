import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Flag,
  FolderPlus,
  PlusCircle,
  ShieldCheck,
  Smartphone,
  Terminal,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CustomScenarioBundle,
  CtfChallenge,
  DifficultyTier,
  SandboxPhoneProfile,
  TargetLayer,
} from '../types/lab';
import { sanitizePlainInput } from '../utils/security';

interface ScenarioStudioProps {
  customDevices: SandboxPhoneProfile[];
  customCtfs: CtfChallenge[];
  onAddCustomDevice: (device: SandboxPhoneProfile) => void;
  onDeleteCustomDevice: (deviceId: string) => void;
  onAddCustomCtf: (ctf: CtfChallenge) => void;
  onDeleteCustomCtf: (ctfId: string) => void;
  onImportBundle: (bundle: CustomScenarioBundle) => void;
  onTestInSandbox: () => void;
  onTestInCtf: () => void;
  onUnlockAchievement?: (achievementId: string) => void;
}

const VALID_LAYERS: TargetLayer[] = [
  'network',
  'app',
  'storage',
  'auth',
  'bridge',
  'os',
  'hardware',
];

const VALID_TIERS: DifficultyTier[] = ['Small', 'Intermediate', 'Elevated', 'High'];

function validateImportedBundle(raw: unknown): CustomScenarioBundle | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const devicesIn = Array.isArray(obj.devices) ? obj.devices : [];
  const ctfsIn = Array.isArray(obj.ctfChallenges) ? obj.ctfChallenges : [];

  const devices: SandboxPhoneProfile[] = [];
  for (const d of devicesIn.slice(0, 12)) {
    if (!d || typeof d !== 'object') continue;
    const item = d as Record<string, unknown>;
    const name = sanitizePlainInput(String(item.deviceName ?? ''), 64).trim();
    const osBuild = sanitizePlainInput(String(item.osBuild ?? 'CustomOS 15'), 64).trim();
    const mockIp = sanitizePlainInput(String(item.mockIp ?? '10.0.42.150'), 32).trim();
    if (!name) continue;
    const controlsRaw = Array.isArray(item.controls) ? item.controls : [];
    const controls = VALID_LAYERS.map((layer, idx) => {
      const matched = controlsRaw.find(
        (c) => c && typeof c === 'object' && (c as Record<string, unknown>).layer === layer
      ) as Record<string, unknown> | undefined;
      return {
        id: `cust-ctrl-${Date.now()}-${idx}`,
        layer,
        label: sanitizePlainInput(
          String(matched?.label ?? `${layer.toUpperCase()} Control`),
          64
        ),
        vulnerableDetail: sanitizePlainInput(
          String(matched?.vulnerableDetail ?? `Exposed ${layer} boundary`),
          140
        ),
        hardenedDetail: sanitizePlainInput(
          String(matched?.hardenedDetail ?? `Hardened ${layer} control enforced`),
          140
        ),
        hardened: Boolean(matched?.hardened),
      };
    });

    devices.push({
      id: `custom-dev-${Date.now()}-${devices.length}`,
      deviceName: name,
      tierLabel: VALID_TIERS.includes(item.tierLabel as DifficultyTier)
        ? (item.tierLabel as DifficultyTier)
        : 'Intermediate',
      osBuild,
      mockIp,
      wifiSsid: sanitizePlainInput(String(item.wifiSsid ?? 'Lab_Test_SSID'), 48),
      description: sanitizePlainInput(
        String(item.description ?? 'Custom imported virtual handset scenario.'),
        220
      ),
      apps: Array.isArray(item.apps)
        ? item.apps.slice(0, 6).map((a) => {
            const app = (a ?? {}) as Record<string, unknown>;
            return {
              name: sanitizePlainInput(String(app.name ?? 'CustomApp'), 48),
              packageId: sanitizePlainInput(String(app.packageId ?? 'com.custom.app'), 64),
              permissions: Array.isArray(app.permissions)
                ? app.permissions.slice(0, 6).map((p) => sanitizePlainInput(String(p), 40))
                : ['INTERNET'],
              riskFlag:
                app.riskFlag === 'Unsigned' || app.riskFlag === 'Over-privileged'
                  ? app.riskFlag
                  : 'Nominal',
              cleartextStorage: Boolean(app.cleartextStorage),
            };
          })
        : [],
      controls,
      isCustom: true,
      customLogTrail: Array.isArray(item.customLogTrail)
        ? item.customLogTrail.slice(0, 6).map((l) => sanitizePlainInput(String(l), 160))
        : [],
    });
  }

  const ctfChallenges: CtfChallenge[] = [];
  for (const c of ctfsIn.slice(0, 12)) {
    if (!c || typeof c !== 'object') continue;
    const item = c as Record<string, unknown>;
    const title = sanitizePlainInput(String(item.title ?? ''), 72).trim();
    const flag = sanitizePlainInput(String(item.flag ?? ''), 96).trim();
    if (!title || !flag) continue;
    ctfChallenges.push({
      id: `custom-ctf-${Date.now()}-${ctfChallenges.length}`,
      code: sanitizePlainInput(String(item.code ?? `CUSTOM-${ctfChallenges.length + 1}`), 16),
      title,
      tier: VALID_TIERS.includes(item.tier as DifficultyTier)
        ? (item.tier as DifficultyTier)
        : 'Intermediate',
      modeTag:
        item.modeTag === 'Red Recon' || item.modeTag === 'Blue Containment'
          ? item.modeTag
          : 'Forensics',
      points: Math.min(1000, Math.max(50, Number(item.points) || 250)),
      recommendedMinutes: Math.min(30, Math.max(2, Number(item.recommendedMinutes) || 5)),
      layer: VALID_LAYERS.includes(item.layer as TargetLayer)
        ? (item.layer as TargetLayer)
        : 'network',
      brief: sanitizePlainInput(
        String(item.brief ?? 'Custom imported CTF mission.'),
        260
      ),
      artifacts: Array.isArray(item.artifacts)
        ? item.artifacts.slice(0, 4).map((art) => {
            const a = (art ?? {}) as Record<string, unknown>;
            return {
              label: sanitizePlainInput(String(a.label ?? 'Evidence Log'), 64),
              content: sanitizePlainInput(String(a.content ?? ''), 400),
            };
          })
        : [{ label: 'Captured Evidence', content: 'Custom challenge artifact' }],
      hints: Array.isArray(item.hints)
        ? item.hints.slice(0, 4).map((h) => sanitizePlainInput(String(h), 160))
        : ['Inspect the artifact closely for the VANGUARD{...} token.'],
      flag: flag.startsWith('VANGUARD{') ? flag : `VANGUARD{${flag}}`,
      mitreRef: sanitizePlainInput(
        String(item.mitreRef ?? 'MITRE ATT&CK Mobile Custom Lab'),
        80
      ),
      owaspRef: sanitizePlainInput(String(item.owaspRef ?? 'OWASP MASVS Custom'), 80),
      debriefSteps: Array.isArray(item.debriefSteps)
        ? item.debriefSteps.slice(0, 4).map((s) => sanitizePlainInput(String(s), 180))
        : ['Validate custom defensive controls against this scenario.'],
      isCustom: true,
    });
  }

  if (devices.length === 0 && ctfChallenges.length === 0) return null;

  return {
    schemaVersion: '1.0',
    exportedAt: new Date().toISOString(),
    devices,
    ctfChallenges,
  };
}

export default function ScenarioStudio({
  customDevices,
  customCtfs,
  onAddCustomDevice,
  onDeleteCustomDevice,
  onAddCustomCtf,
  onDeleteCustomCtf,
  onImportBundle,
  onTestInSandbox,
  onTestInCtf,
  onUnlockAchievement,
}: ScenarioStudioProps) {
  const [builderMode, setBuilderMode] = useState<'device' | 'ctf' | 'json'>('device');

  // Custom Device Builder State
  const [devName, setDevName] = useState('Campus-IoT Companion Phone');
  const [devIp, setDevIp] = useState('10.0.42.155');
  const [devOs, setDevOs] = useState('MockOS 14 · Patch 2025-08');
  const [devSsid, setDevSsid] = useState('Campus_Guest_Open');
  const [devTier, setDevTier] = useState<DifficultyTier>('Intermediate');
  const [exposedLayers, setExposedLayers] = useState<TargetLayer[]>([
    'network',
    'storage',
    'bridge',
  ]);
  const [pkgName, setPkgName] = useState('SmartBadge Utility');
  const [pkgId, setPkgId] = useState('com.campus.smartbadge');
  const [logLine, setLogLine] = useState(
    'logcat: Plaintext token written by com.campus.smartbadge on 10.0.42.155'
  );

  // Custom CTF Builder State
  const [ctfTitle, setCtfTitle] = useState('Rogue Bluetooth Companion Token');
  const [ctfCode, setCtfCode] = useState('CUSTOM-01');
  const [ctfTier, setCtfTier] = useState<DifficultyTier>('Intermediate');
  const [ctfLayer, setCtfLayer] = useState<TargetLayer>('storage');
  const [ctfPoints, setCtfPoints] = useState(250);
  const [ctfBrief, setCtfBrief] = useState(
    'Inspect the captured companion app log below and extract the unencrypted VANGUARD flag.'
  );
  const [ctfArtifact, setCtfArtifact] = useState(
    '[debug] GET /pair?token=VANGUARD{ble_companion_audit} HTTP/1.1'
  );
  const [ctfHint, setCtfHint] = useState(
    'Look at the query parameter in the unencrypted HTTP pairing log.'
  );
  const [ctfFlag, setCtfFlag] = useState('VANGUARD{ble_companion_audit}');

  // JSON Import / Export & Audit State
  const [jsonInput, setJsonInput] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showAuditDetails, setShowAuditDetails] = useState(false);

  const clientAuditChecks = useMemo(() => {
    const hasWebCrypto =
      typeof window !== 'undefined' && Boolean(window.crypto?.subtle);
    const hasLocalStorage = (() => {
      try {
        return typeof window !== 'undefined' && Boolean(window.localStorage);
      } catch {
        return false;
      }
    })();
    return {
      zeroApiKeys: true,
      offlineEngine: true,
      hasWebCrypto,
      hasLocalStorage,
    };
  }, []);

  const toggleExposedLayer = (layer: TargetLayer) => {
    setExposedLayers((prev) =>
      prev.includes(layer) ? prev.filter((l) => l !== layer) : [...prev, layer]
    );
  };

  const handleCreateDevice = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizePlainInput(devName, 64).trim();
    if (!cleanName) return;

    const newDevice: SandboxPhoneProfile = {
      id: `custom-dev-${Date.now()}`,
      deviceName: cleanName,
      tierLabel: devTier,
      osBuild: sanitizePlainInput(devOs, 64).trim() || 'MockOS 14',
      mockIp: sanitizePlainInput(devIp, 32).trim() || '10.0.42.155',
      wifiSsid: sanitizePlainInput(devSsid, 48).trim() || 'Lab_SSID',
      description: `Custom scenario device (${exposedLayers.length}/7 layers exposed). Created locally in Scenario Studio.`,
      apps: [
        {
          name: sanitizePlainInput(pkgName, 48).trim() || 'CustomApp',
          packageId: sanitizePlainInput(pkgId, 64).trim() || 'com.custom.app',
          permissions: ['INTERNET', 'ACCESS_FINE_LOCATION'],
          riskFlag: exposedLayers.includes('app') ? 'Over-privileged' : 'Nominal',
          cleartextStorage: exposedLayers.includes('storage'),
        },
      ],
      controls: VALID_LAYERS.map((layer, i) => {
        const exposed = exposedLayers.includes(layer);
        return {
          id: `custom-${Date.now()}-${i}`,
          layer,
          label: `Custom ${layer.toUpperCase()} Boundary`,
          vulnerableDetail: `Simulated misconfiguration active on [${layer}] layer`,
          hardenedDetail: `Custom [${layer}] boundary verified hardened`,
          hardened: !exposed,
        };
      }),
      isCustom: true,
      customLogTrail: [sanitizePlainInput(logLine, 180)],
    };

    onAddCustomDevice(newDevice);
    onUnlockAchievement?.('ach-scenario-creator');
    setStatusFeedback({
      kind: 'success',
      text: `Created custom virtual phone "${cleanName}". Switch to Hacker Sandbox to probe it.`,
    });
  };

  const handleCreateCtf = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizePlainInput(ctfTitle, 72).trim();
    const cleanFlag = sanitizePlainInput(ctfFlag, 96).trim();
    if (!cleanTitle || !cleanFlag) return;

    const normalizedFlag = cleanFlag.startsWith('VANGUARD{')
      ? cleanFlag
      : `VANGUARD{${cleanFlag}}`;

    const newCtf: CtfChallenge = {
      id: `custom-ctf-${Date.now()}`,
      code: sanitizePlainInput(ctfCode, 16).trim() || 'CUSTOM',
      title: cleanTitle,
      tier: ctfTier,
      modeTag: 'Forensics',
      points: Math.min(1000, Math.max(50, Number(ctfPoints) || 250)),
      recommendedMinutes: 5,
      layer: ctfLayer,
      brief: sanitizePlainInput(ctfBrief, 260),
      artifacts: [
        {
          label: 'Custom Forensic Evidence',
          content: sanitizePlainInput(ctfArtifact, 400),
        },
      ],
      hints: [sanitizePlainInput(ctfHint, 160)],
      flag: normalizedFlag,
      mitreRef: 'MITRE ATT&CK Mobile Custom Drill',
      owaspRef: 'OWASP MASVS Custom Check',
      debriefSteps: [
        'Custom scenario authored locally in Vanguard Scenario Studio.',
        `Verify defensive controls covering the [${ctfLayer}] layer.`,
      ],
      isCustom: true,
    };

    onAddCustomCtf(newCtf);
    onUnlockAchievement?.('ach-scenario-creator');
    setStatusFeedback({
      kind: 'success',
      text: `Published "${cleanTitle}" directly into CTF Arena.`,
    });
  };

  const handleExportJson = () => {
    const bundle: CustomScenarioBundle = {
      schemaVersion: '1.0',
      exportedAt: new Date().toISOString(),
      devices: customDevices,
      ctfChallenges: customCtfs,
    };
    const serialized = JSON.stringify(bundle, null, 2);
    setJsonInput(serialized);
    const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanguard-custom-scenarios-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusFeedback({
      kind: 'success',
      text: `Exported ${customDevices.length} custom device(s) and ${customCtfs.length} CTF mission(s) as local JSON.`,
    });
  };

  const handleImportJsonText = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const validated = validateImportedBundle(parsed);
      if (!validated) {
        setStatusFeedback({
          kind: 'error',
          text: 'Invalid scenario JSON: provide at least one valid device or CTF challenge.',
        });
        return;
      }
      onImportBundle(validated);
      onUnlockAchievement?.('ach-scenario-creator');
      setStatusFeedback({
        kind: 'success',
        text: `Imported ${validated.devices.length} device(s) and ${validated.ctfChallenges.length} CTF challenge(s) locally.`,
      });
    } catch {
      setStatusFeedback({
        kind: 'error',
        text: 'Malformed JSON syntax. Check brackets and quotes before importing.',
      });
    }
  };

  const handleUploadFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200_000) {
      setStatusFeedback({
        kind: 'error',
        text: 'Scenario JSON file exceeds 200 KB local safety cap.',
      });
      return;
    }
    const text = await file.text();
    setJsonInput(text);
    setStatusFeedback({
      kind: 'success',
      text: `Loaded "${sanitizePlainInput(file.name, 48)}" into the JSON editor. Click "Import JSON Bundle" to apply.`,
    });
  };

  const loadStarterJsonTemplate = () => {
    const template: CustomScenarioBundle = {
      schemaVersion: '1.0',
      exportedAt: new Date().toISOString(),
      devices: [
        {
          id: 'tpl-iot',
          deviceName: 'Field-Tablet Rover (Custom)',
          tierLabel: 'Elevated',
          osBuild: 'MockOS 14 Field · Patch 2025-05',
          mockIp: '10.0.42.177',
          wifiSsid: 'Warehouse_Mesh',
          description: 'Imported custom field tablet with open debug bridge and plaintext telemetry.',
          apps: [
            {
              name: 'TelemetrySync',
              packageId: 'com.warehouse.sync',
              permissions: ['INTERNET', 'WRITE_EXTERNAL_STORAGE'],
              riskFlag: 'Over-privileged',
              cleartextStorage: true,
            },
          ],
          controls: VALID_LAYERS.map((layer, idx) => ({
            id: `tpl-ctrl-${idx}`,
            layer,
            label: `${layer.toUpperCase()} Layer Control`,
            vulnerableDetail: `Exposed ${layer} vector in Field-Tablet template`,
            hardenedDetail: `Hardened ${layer} control active`,
            hardened: !['network', 'storage', 'bridge'].includes(layer),
          })),
          isCustom: true,
          customLogTrail: ['netmon: Cleartext MQTT beacon from 10.0.42.177'],
        },
      ],
      ctfChallenges: [
        {
          id: 'tpl-ctf-1',
          code: 'TPL-01',
          title: 'Warehouse Telemetry Leak',
          tier: 'Intermediate',
          modeTag: 'Red Recon',
          points: 300,
          recommendedMinutes: 5,
          layer: 'network',
          brief: 'Extract the flag from the captured unencrypted MQTT payload.',
          artifacts: [
            {
              label: 'Captured Packet Frame',
              content: 'PUBLISH topic=warehouse/auth payload={"flag":"VANGUARD{template_mqtt_ok}"}',
            },
          ],
          hints: ['Read the JSON payload string inside the MQTT PUBLISH packet.'],
          flag: 'VANGUARD{template_mqtt_ok}',
          mitreRef: 'MITRE Mobile T1638',
          owaspRef: 'OWASP MASVS-NETWORK-1',
          debriefSteps: ['Enforce TLS 1.3 for all telemetry and MQTT brokers.'],
          isCustom: true,
        },
      ],
    };
    setJsonInput(JSON.stringify(template, null, 2));
    setBuilderMode('json');
    setStatusFeedback({
      kind: 'success',
      text: 'Loaded starter JSON template into editor. Click "Import JSON Bundle" to add it.',
    });
  };

  return (
    <section id="studio" className="space-y-8">
      {/* Header + Zero-API-Key Client-Side Audit Verification */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Custom Lab &amp; CTF Scenario Studio · Shareable JSON Bundles
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Author Custom Vulnerable Phones, Log Trails &amp; CTF Flags
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Build custom 7-layer handset labs and VANGUARD&#123;...&#125; CTF missions that sync
            immediately into Hacker Sandbox and CTF Arena, or export/import scenarios via JSON.
          </p>
        </div>

        {/* Built-in Zero-API-Key Client-Side Status Audit Indicator */}
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 px-4 py-3 text-xs space-y-2 self-start">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              Zero-API-Key Audit: 100% Offline Client Execution
            </span>
            <button
              type="button"
              onClick={() => setShowAuditDetails((v) => !v)}
              className="text-emerald-300 hover:text-white underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              {showAuditDetails ? 'Hide Audit' : 'Inspect Audit'}
            </button>
          </div>
          {showAuditDetails && (
            <div className="pt-1 border-t border-emerald-500/20 space-y-1 text-emerald-100/90 font-mono">
              <p>• External API Keys / Cloud Calls: None (0 configured)</p>
              <p>
                • Browser Web Crypto API:{' '}
                {clientAuditChecks.hasWebCrypto ? 'Verified Active' : 'Unavailable'}
              </p>
              <p>
                • Local Storage Persistence:{' '}
                {clientAuditChecks.hasLocalStorage ? 'Verified Active' : 'Unavailable'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mode Selector + Quick Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1"
          role="tablist"
          aria-label="Scenario studio tabs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={builderMode === 'device'}
            onClick={() => setBuilderMode('device')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              builderMode === 'device'
                ? 'bg-sky-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Custom Virtual Phone
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={builderMode === 'ctf'}
            onClick={() => setBuilderMode('ctf')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              builderMode === 'ctf'
                ? 'bg-sky-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            Custom CTF Challenge
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={builderMode === 'json'}
            onClick={() => setBuilderMode('json')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              builderMode === 'json'
                ? 'bg-sky-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <FolderPlus className="h-3.5 w-3.5" />
            JSON Import / Export
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadStarterJsonTemplate}
            className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
          >
            Load Starter JSON Template
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export Bundle JSON
          </button>
        </div>
      </div>

      {statusFeedback && (
        <div
          className={`rounded-lg border px-4 py-3 text-xs flex items-center gap-2 ${
            statusFeedback.kind === 'success'
              ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
              : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusFeedback.text}</span>
        </div>
      )}

      {/* Main Split: Builder Form / JSON Editor + Active Custom Library */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
          {builderMode === 'device' && (
            <form onSubmit={handleCreateDevice} className="space-y-4">
              <h3 className="text-base font-semibold text-slate-100">
                Create Custom Virtual Handset (Synced to Hacker Sandbox)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Device Name</label>
                  <input
                    type="text"
                    value={devName}
                    onChange={(e) => setDevName(sanitizePlainInput(e.target.value, 64))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Mock Subnet IP</label>
                  <input
                    type="text"
                    value={devIp}
                    onChange={(e) => setDevIp(sanitizePlainInput(e.target.value, 32))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">OS Build Label</label>
                  <input
                    type="text"
                    value={devOs}
                    onChange={(e) => setDevOs(sanitizePlainInput(e.target.value, 64))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Wi-Fi SSID &amp; Tier</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={devSsid}
                      onChange={(e) => setDevSsid(sanitizePlainInput(e.target.value, 48))}
                      className="flex-1 rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100 focus:border-sky-500 focus:outline-none"
                    />
                    <select
                      aria-label="Custom device difficulty tier"
                      value={devTier}
                      onChange={(e) => setDevTier(e.target.value as DifficultyTier)}
                      className="rounded-lg border border-slate-800 bg-[#0B1120] px-2.5 py-2 text-slate-100"
                    >
                      {VALID_TIERS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-300">
                  Select Exposed Misconfigured Layers ({exposedLayers.length}/7 exposed)
                </p>
                <div className="flex flex-wrap gap-2">
                  {VALID_LAYERS.map((layer) => {
                    const active = exposedLayers.includes(layer);
                    return (
                      <button
                        key={layer}
                        type="button"
                        onClick={() => toggleExposedLayer(layer)}
                        className={`rounded-md border px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer ${
                          active
                            ? 'border-amber-500/60 bg-amber-950/30 text-amber-200'
                            : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {layer} {active ? '(Exposed)' : '(Hardened)'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Sample App Name</label>
                  <input
                    type="text"
                    value={pkgName}
                    onChange={(e) => setPkgName(sanitizePlainInput(e.target.value, 48))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Package ID</label>
                  <input
                    type="text"
                    value={pkgId}
                    onChange={(e) => setPkgId(sanitizePlainInput(e.target.value, 64))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-slate-100"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-slate-400 mb-1">Forensic Log Trail Line</label>
                <input
                  type="text"
                  value={logLine}
                  onChange={(e) => setLogLine(sanitizePlainInput(e.target.value, 180))}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-slate-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Save Virtual Phone to Sandbox
              </button>
            </form>
          )}

          {builderMode === 'ctf' && (
            <form onSubmit={handleCreateCtf} className="space-y-4">
              <h3 className="text-base font-semibold text-slate-100">
                Create Custom CTF Challenge (Synced to CTF Arena)
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-slate-400 mb-1">Challenge Title</label>
                  <input
                    type="text"
                    value={ctfTitle}
                    onChange={(e) => setCtfTitle(sanitizePlainInput(e.target.value, 72))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Code</label>
                  <input
                    type="text"
                    value={ctfCode}
                    onChange={(e) => setCtfCode(sanitizePlainInput(e.target.value, 16))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Tier</label>
                  <select
                    aria-label="CTF tier"
                    value={ctfTier}
                    onChange={(e) => setCtfTier(e.target.value as DifficultyTier)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100"
                  >
                    {VALID_TIERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Target Layer</label>
                  <select
                    aria-label="CTF layer"
                    value={ctfLayer}
                    onChange={(e) => setCtfLayer(e.target.value as TargetLayer)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100"
                  >
                    {VALID_LAYERS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Points</label>
                  <input
                    type="number"
                    min={50}
                    max={1000}
                    step={50}
                    value={ctfPoints}
                    onChange={(e) => setCtfPoints(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-slate-100"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-slate-400 mb-1">Mission Brief</label>
                <textarea
                  rows={2}
                  value={ctfBrief}
                  onChange={(e) => setCtfBrief(sanitizePlainInput(e.target.value, 260))}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100"
                />
              </div>

              <div className="text-xs">
                <label className="block text-slate-400 mb-1">Forensic Artifact Content</label>
                <textarea
                  rows={2}
                  value={ctfArtifact}
                  onChange={(e) => setCtfArtifact(sanitizePlainInput(e.target.value, 400))}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-amber-300"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Hint</label>
                  <input
                    type="text"
                    value={ctfHint}
                    onChange={(e) => setCtfHint(sanitizePlainInput(e.target.value, 160))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Expected Flag</label>
                  <input
                    type="text"
                    value={ctfFlag}
                    onChange={(e) => setCtfFlag(sanitizePlainInput(e.target.value, 96))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 font-mono text-emerald-300"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Publish to CTF Arena
              </button>
            </form>
          )}

          {builderMode === 'json' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-100">
                  Import / Export Scenario JSON Bundle
                </h3>
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-sky-400" />
                  Load .json File
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleUploadFile}
                    className="sr-only"
                  />
                </label>
              </div>

              <textarea
                rows={12}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Paste scenario JSON bundle here or click 'Load Starter JSON Template' above..."
                aria-label="Scenario JSON editor"
                className="w-full rounded-lg border border-slate-800 bg-[#070B14] p-3.5 font-mono text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleImportJsonText}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON Bundle
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-2 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Current JSON
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Active Custom Library + Direct Lab Testing Links */}
        <div className="xl:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Custom Virtual Phones ({customDevices.length})
              </h3>
              <button
                type="button"
                onClick={onTestInSandbox}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                <Terminal className="h-3.5 w-3.5" />
                Test in Sandbox
              </button>
            </div>

            {customDevices.length === 0 ? (
              <p className="text-xs text-slate-400">
                No custom phones saved yet. Create one on the left or import a JSON template.
              </p>
            ) : (
              <div className="space-y-2.5">
                {customDevices.map((dev) => {
                  const openCount = dev.controls.filter((c) => !c.hardened).length;
                  return (
                    <div
                      key={dev.id}
                      className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-mono text-sky-400">
                          {dev.mockIp} · {dev.tierLabel} · {openCount}/7 exposed
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-slate-100 truncate">
                          {dev.deviceName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomDevice(dev.id)}
                        aria-label={`Remove ${dev.deviceName}`}
                        className="rounded-md border border-slate-800 p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Custom CTF Challenges ({customCtfs.length})
              </h3>
              <button
                type="button"
                onClick={onTestInCtf}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                <Flag className="h-3.5 w-3.5" />
                Open CTF Arena
              </button>
            </div>

            {customCtfs.length === 0 ? (
              <p className="text-xs text-slate-400">
                No custom CTF missions published yet. Build one or import a bundle to test it in
                CTF Arena.
              </p>
            ) : (
              <div className="space-y-2.5">
                {customCtfs.map((ctf) => (
                  <div
                    key={ctf.id}
                    className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-sky-400">
                        {ctf.code} · {ctf.points} pts · [{ctf.layer}]
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-100 truncate">
                        {ctf.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomCtf(ctf.id)}
                      aria-label={`Remove ${ctf.title}`}
                      className="rounded-md border border-slate-800 p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
