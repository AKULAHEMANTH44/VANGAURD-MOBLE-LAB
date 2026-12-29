import { useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Database,
  Fingerprint,
  HardDrive,
  Lock,
  Radio,
  ShieldCheck,
  Smartphone,
  Terminal,
  Wifi,
} from 'lucide-react';
import { TargetLayer, VirtualControlState } from '../types/lab';

interface VirtualPhoneStageProps {
  deviceName: string;
  osLabel: string;
  wifiLabel: string;
  mockIp: string;
  activeLayer: TargetLayer;
  onSelectLayer?: (layer: TargetLayer) => void;
  controls: VirtualControlState[];
  diagramType?: 'architecture' | 'network' | 'enclave';
  simulatedAlert?: string | null;
  isPatched?: boolean;
}

const DIAGRAM_PATHS: Record<'architecture' | 'network' | 'enclave', string> = {
  architecture: '/src/assets/images/hero_mobile_architecture_1797313682387.jpg',
  network: '/src/assets/images/diagram_network_mitm_1797313682972.jpg',
  enclave: '/src/assets/images/diagram_defense_shield_1797313682562.jpg',
};

const DIAGRAM_ALT: Record<'architecture' | 'network' | 'enclave', string> = {
  architecture: 'Isometric technical diagram of mobile OS and silicon security layers',
  network: 'Diagram of wireless signal packet flow between smartphone, router, and server',
  enclave: 'Technical illustration of hardware security enclave microchip',
};

const LAYER_META: { id: TargetLayer; label: string; icon: typeof Wifi }[] = [
  { id: 'network', label: 'Network & RF', icon: Wifi },
  { id: 'app', label: 'App Sandbox', icon: Smartphone },
  { id: 'storage', label: 'Data & Keystore', icon: Database },
  { id: 'auth', label: 'Auth & Lockscreen', icon: Fingerprint },
  { id: 'bridge', label: 'Debug Bridge', icon: Terminal },
  { id: 'os', label: 'OS & Kernel', icon: HardDrive },
  { id: 'hardware', label: 'Silicon Enclave', icon: Cpu },
];

export default function VirtualPhoneStage({
  deviceName,
  osLabel,
  wifiLabel,
  mockIp,
  activeLayer,
  onSelectLayer,
  controls,
  diagramType = 'architecture',
  simulatedAlert,
  isPatched = false,
}: VirtualPhoneStageProps) {
  const [stageTab, setStageTab] = useState<'device' | 'blueprint'>('device');
  const [imgFailed, setImgFailed] = useState(false);

  const hardenedCount = controls.filter((c) => c.hardened).length;
  const totalCount = controls.length;
  const allHardened = totalCount > 0 && hardenedCount === totalCount;

  const activeLayerControls = controls.filter((c) => c.layer === activeLayer);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <p className="text-xs font-medium text-slate-400">
            Virtual Sandbox Target · <span className="font-mono tabular-nums">{mockIp}</span>
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-100">{deviceName}</h3>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#0B1120] p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setStageTab('device')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageTab === 'device'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            7-Layer Device
          </button>
          <button
            type="button"
            onClick={() => setStageTab('blueprint')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageTab === 'blueprint'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            System Diagram
          </button>
        </div>
      </div>

      {stageTab === 'blueprint' ? (
        <div className="mt-5">
          <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-[#0B1120] aspect-video">
            {!imgFailed ? (
              <img
                src={DIAGRAM_PATHS[diagramType]}
                alt={DIAGRAM_ALT[diagramType]}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-slate-900 to-slate-950">
                <Cpu className="h-10 w-10 text-sky-400" />
                <p className="text-sm font-medium text-slate-200">{DIAGRAM_ALT[diagramType]}</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent p-4">
              <p className="text-xs text-slate-300">
                Architectural Layer Focus:{' '}
                <span className="font-semibold text-sky-300">
                  {LAYER_META.find((l) => l.id === activeLayer)?.label}
                </span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Handset Simulation Frame */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[270px] rounded-[28px] border border-slate-700/80 bg-[#0B1120] p-3.5">
              <div className="flex items-center justify-between px-2 pb-3 text-[11px] font-mono tabular-nums text-slate-400 border-b border-slate-800/80">
                <span>{wifiLabel.split(' ')[0]}</span>
                <span>22:03</span>
              </div>

              <div className="mt-3 space-y-2.5">
                <div className="rounded-lg border border-slate-800 bg-[#111827] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-400">Device Posture</span>
                    {allHardened || isPatched ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Hardened
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Exposed
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs font-mono tabular-nums text-slate-200">
                    {hardenedCount} / {totalCount} controls hardened
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400 truncate">{osLabel}</p>
                </div>

                {simulatedAlert && (
                  <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[11px] font-semibold text-amber-300">
                          Simulated Signal Observation
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-amber-100/90">
                          {simulatedAlert}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-lg border border-slate-800 bg-[#111827] p-3 space-y-2">
                  <p className="text-[11px] font-medium text-slate-400">Active Interfaces</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Radio className="h-3.5 w-3.5 text-sky-400" />
                      Wi-Fi Link
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 truncate max-w-[115px]">
                      {wifiLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-sky-400" />
                      7-Layer Audit
                    </span>
                    <span className="font-mono text-[11px] text-sky-300">Interactive</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Layer Inspection Stack */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">
                7 Security Layers (Select layer to inspect controls)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LAYER_META.map((layer) => {
                const Icon = layer.icon;
                const layerControls = controls.filter((c) => c.layer === layer.id);
                const anyVulnerable = layerControls.some((c) => !c.hardened);
                const isSelected = activeLayer === layer.id;

                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => onSelectLayer?.(layer.id)}
                    className={`text-left rounded-lg border px-3.5 py-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-sky-500/70 bg-sky-950/25'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                        <Icon className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                        {layer.label}
                      </span>
                      {layerControls.length > 0 && (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                            anyVulnerable ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {anyVulnerable ? (
                            <>
                              <AlertTriangle className="h-3 w-3" />
                              Exposed
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3 w-3" />
                              Secured
                            </>
                          )}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Layer Detail List */}
            {activeLayerControls.length > 0 ? (
              <div className="pt-1 space-y-2">
                {activeLayerControls.map((ctrl) => (
                  <div
                    key={ctrl.id}
                    className="rounded-lg border border-slate-800 bg-[#0B1120] px-4 py-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-slate-200">{ctrl.label}</span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                          ctrl.hardened ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {ctrl.hardened ? (
                          <>
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Patched
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Vulnerable
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      {ctrl.hardened ? ctrl.hardenedDetail : ctrl.vulnerableDetail}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] px-4 py-3 text-xs text-slate-400">
                No exposures configured on the {LAYER_META.find((l) => l.id === activeLayer)?.label}{' '}
                layer for this scenario; baseline isolation is active.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
