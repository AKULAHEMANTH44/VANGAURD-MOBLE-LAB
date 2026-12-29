import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Lock,
  Play,
  Radio,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  CYBER_TOOL_ARSENAL,
  FRIDA_SCRIPT_PRESETS,
  MITRE_MOBILE_TECHNIQUES,
  OWASP_MOBILE_RISKS,
  WIRELESS_BREAKDOWN_CHEATS,
} from '../data/cyberSourcesData';
import { sanitizePlainInput } from '../utils/security';

type LibraryTab = 'mitre' | 'owasp' | 'wireless' | 'frida' | 'tools';

interface CyberLibraryProps {
  onOpenToolkitTab?: (tab: 'packets' | 'wifi-defense' | 'hsm' | 'frida' | 'wifi-timer') => void;
  onOpenSandbox?: () => void;
  onOpenAcademy?: () => void;
}

export default function CyberLibrary({
  onOpenToolkitTab,
  onOpenSandbox,
  onOpenAcademy,
}: CyberLibraryProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>('wireless');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Selected sub-items for deep inspection
  const [selectedMitreId, setSelectedMitreId] = useState<string>(MITRE_MOBILE_TECHNIQUES[0].id);
  const [selectedOwaspCode, setSelectedOwaspCode] = useState<string>(OWASP_MOBILE_RISKS[0].code);
  const [selectedWirelessId, setSelectedWirelessId] = useState<string>(WIRELESS_BREAKDOWN_CHEATS[0].id);
  const [selectedFridaId, setSelectedFridaId] = useState<string>(FRIDA_SCRIPT_PRESETS[0].id);
  const [selectedToolCategory, setSelectedToolCategory] = useState<string>('All');

  const handleCopy = (text: string, key: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback ignore safely
    }
  };

  // Filtered lists based on search
  const normalizedQuery = searchQuery.toLowerCase().trim();

  const filteredMitre = useMemo(() => {
    if (!normalizedQuery) return MITRE_MOBILE_TECHNIQUES;
    return MITRE_MOBILE_TECHNIQUES.filter(
      (m) =>
        m.name.toLowerCase().includes(normalizedQuery) ||
        m.id.toLowerCase().includes(normalizedQuery) ||
        m.tactic.toLowerCase().includes(normalizedQuery) ||
        m.description.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredOwasp = useMemo(() => {
    if (!normalizedQuery) return OWASP_MOBILE_RISKS;
    return OWASP_MOBILE_RISKS.filter(
      (o) =>
        o.code.toLowerCase().includes(normalizedQuery) ||
        o.title.toLowerCase().includes(normalizedQuery) ||
        o.summary.toLowerCase().includes(normalizedQuery) ||
        o.masvsDomain.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredWireless = useMemo(() => {
    if (!normalizedQuery) return WIRELESS_BREAKDOWN_CHEATS;
    return WIRELESS_BREAKDOWN_CHEATS.filter(
      (w) =>
        w.title.toLowerCase().includes(normalizedQuery) ||
        w.category.toLowerCase().includes(normalizedQuery) ||
        w.attackMechanic.toLowerCase().includes(normalizedQuery) ||
        w.preventionControl.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredFrida = useMemo(() => {
    if (!normalizedQuery) return FRIDA_SCRIPT_PRESETS;
    return FRIDA_SCRIPT_PRESETS.filter(
      (f) =>
        f.title.toLowerCase().includes(normalizedQuery) ||
        f.targetFramework.toLowerCase().includes(normalizedQuery) ||
        f.description.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredTools = useMemo(() => {
    return CYBER_TOOL_ARSENAL.filter((t) => {
      const matchesCategory =
        selectedToolCategory === 'All' || t.category === selectedToolCategory;
      const matchesQuery =
        !normalizedQuery ||
        t.name.toLowerCase().includes(normalizedQuery) ||
        t.description.toLowerCase().includes(normalizedQuery) ||
        t.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [selectedToolCategory, normalizedQuery]);

  const selectedMitreItem =
    MITRE_MOBILE_TECHNIQUES.find((m) => m.id === selectedMitreId) ?? MITRE_MOBILE_TECHNIQUES[0];

  const selectedOwaspItem =
    OWASP_MOBILE_RISKS.find((o) => o.code === selectedOwaspCode) ?? OWASP_MOBILE_RISKS[0];

  const selectedWirelessItem =
    WIRELESS_BREAKDOWN_CHEATS.find((w) => w.id === selectedWirelessId) ??
    WIRELESS_BREAKDOWN_CHEATS[0];

  const selectedFridaItem =
    FRIDA_SCRIPT_PRESETS.find((f) => f.id === selectedFridaId) ?? FRIDA_SCRIPT_PRESETS[0];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-sky-400" />
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
                Cybersecurity Knowledge Hub &amp; Attack/Defense Reference
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
              Authentic ethical hacking cheat sheets, industry attack frameworks, Wi-Fi breakdown mechanics,
              Frida runtime hooking scripts, and verified defensive countermeasures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenToolkitTab && (
              <button
                type="button"
                onClick={() => onOpenToolkitTab('wifi-timer')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                Launch Wi-Fi Breakdown Lab
              </button>
            )}
            {onOpenToolkitTab && (
              <button
                type="button"
                onClick={() => onOpenToolkitTab('frida')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Code2 className="h-4 w-4 text-sky-400" />
                Launch Frida Hooking Lab
              </button>
            )}
          </div>
        </div>

        {/* Global Search & Tab Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
            {[
              { id: 'wireless' as const, label: 'Wi-Fi Breakdown & Jamming', icon: Wifi },
              { id: 'frida' as const, label: 'Frida Script Arsenal', icon: Code2 },
              { id: 'mitre' as const, label: 'MITRE ATT&CK Mobile', icon: Shield },
              { id: 'owasp' as const, label: 'OWASP Mobile Top 10', icon: Lock },
              { id: 'tools' as const, label: 'Cyber Tool Arsenal', icon: Wrench },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[240px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(sanitizePlainInput(e.target.value, 80))}
              placeholder="Search techniques, scripts, tools..."
              className="w-full rounded-lg border border-slate-800 bg-[#0B1120] pl-8 pr-3.5 py-1.5 font-mono text-xs text-slate-100 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* TAB 1: Wi-Fi Breakdown & Jamming Defense Reference */}
      {activeTab === 'wireless' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                Wireless Attack &amp; Defense Vectors ({filteredWireless.length})
              </span>
              <span className="text-xs text-sky-400 font-mono">802.11 / RF / WPA3</span>
            </div>

            <div className="space-y-2">
              {filteredWireless.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedWirelessId(item.id)}
                  className={`w-full text-left rounded-lg border p-3.5 transition-colors cursor-pointer space-y-1 ${
                    selectedWirelessId === item.id
                      ? 'border-sky-500 bg-sky-950/25'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-200">{item.title}</span>
                    <span className="text-sky-400 text-[11px] font-mono">{item.category}</span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">{item.attackMechanic}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-sky-400">{selectedWirelessItem.category}</span>
                <h3 className="text-lg font-bold text-slate-100 mt-0.5">{selectedWirelessItem.title}</h3>
              </div>

              {onOpenToolkitTab && (
                <button
                  type="button"
                  onClick={() => onOpenToolkitTab('wifi-timer')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Test Breakdown in Simulator
                </button>
              )}
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <span className="font-semibold text-slate-300 block">ATTACK MECHANIC &amp; PROTOCOL EXPLOITATION:</span>
                <p className="text-slate-300 leading-relaxed bg-[#0B1120] p-3 rounded-lg border border-slate-800">
                  {selectedWirelessItem.attackMechanic}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 space-y-1">
                  <span className="text-slate-500 block text-[11px]">802.11 REASON CODE / VECTOR:</span>
                  <span className="font-mono text-amber-300 font-semibold">{selectedWirelessItem.reasonCodeOrVector}</span>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 space-y-1">
                  <span className="text-slate-500 block text-[11px]">IMPACT ON MOBILE STATION:</span>
                  <span className="text-rose-300 font-semibold">{selectedWirelessItem.impactOnStation}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  DEFENSIVE HARDENING &amp; MITIGATION CONTROL:
                </span>
                <p className="text-slate-200 leading-relaxed bg-emerald-950/20 p-3 rounded-lg border border-emerald-500/30">
                  {selectedWirelessItem.preventionControl}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5 text-sky-400" />
                    AUDIT / DEMONSTRATION COMMAND:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedWirelessItem.terminalCommand, 'wireless-cmd')}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    {copiedKey === 'wireless-cmd' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === 'wireless-cmd' ? 'Copied' : 'Copy Command'}
                  </button>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 font-mono text-xs text-sky-300 overflow-x-auto">
                  {selectedWirelessItem.terminalCommand}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Frida Script Arsenal */}
      {activeTab === 'frida' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                Frida Hooking Scripts ({filteredFrida.length})
              </span>
              <span className="text-xs text-sky-400 font-mono">ART / Dynamic Hooking</span>
            </div>

            <div className="space-y-2">
              {filteredFrida.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedFridaId(item.id)}
                  className={`w-full text-left rounded-lg border p-3.5 transition-colors cursor-pointer space-y-1 ${
                    selectedFridaId === item.id
                      ? 'border-sky-500 bg-sky-950/25'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-200">{item.title}</span>
                  </div>
                  <p className="text-xs text-slate-400">{item.targetFramework}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-sky-400">{selectedFridaItem.targetFramework}</span>
                <h3 className="text-lg font-bold text-slate-100 mt-0.5">{selectedFridaItem.title}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(selectedFridaItem.codeSnippet, 'frida-code')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'frida-code' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'frida-code' ? 'Copied' : 'Copy Script'}
                </button>

                {onOpenToolkitTab && (
                  <button
                    type="button"
                    onClick={() => onOpenToolkitTab('frida')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Run in Frida Lab
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-300 leading-relaxed">{selectedFridaItem.description}</p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300 font-mono text-[11px]">JAVASCRIPT HOOKING SCRIPT:</span>
                  <span className="text-slate-500 font-mono text-[11px]">Frida v16+ Compatible</span>
                </div>
                <pre className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 font-mono text-xs text-sky-300 overflow-x-auto max-h-72">
                  {selectedFridaItem.codeSnippet}
                </pre>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 text-slate-400 space-y-1">
                <span className="text-slate-300 font-semibold block text-[11px]">VERIFICATION TIP:</span>
                <p className="leading-relaxed">{selectedFridaItem.verificationTip}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MITRE ATT&CK Mobile Matrix */}
      {activeTab === 'mitre' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                Techniques ({filteredMitre.length})
              </span>
              <span className="text-xs text-sky-400 font-mono">MITRE ATT&CK Mobile</span>
            </div>

            <div className="space-y-2">
              {filteredMitre.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMitreId(m.id)}
                  className={`w-full text-left rounded-lg border p-3.5 transition-colors cursor-pointer space-y-1 ${
                    selectedMitreId === m.id
                      ? 'border-sky-500 bg-sky-950/25'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-200">{m.name}</span>
                    <span className="font-mono text-sky-400 text-[11px]">{m.id}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span>{m.tactic}</span>
                    <span>·</span>
                    <span>{m.platform}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                <span>{selectedMitreItem.id}</span>
                <span>·</span>
                <span>{selectedMitreItem.tactic}</span>
                <span>·</span>
                <span>{selectedMitreItem.platform}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-100 mt-1">{selectedMitreItem.name}</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <span className="font-semibold text-slate-300 block">DESCRIPTION:</span>
                <p className="text-slate-300 leading-relaxed bg-[#0B1120] p-3 rounded-lg border border-slate-800">
                  {selectedMitreItem.description}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-amber-300 block">ADVERSARY USE CASE:</span>
                <p className="text-slate-300 leading-relaxed bg-amber-950/20 p-3 rounded-lg border border-amber-500/30">
                  {selectedMitreItem.adversaryUse}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  DEFENSIVE MITIGATION:
                </span>
                <p className="text-slate-200 leading-relaxed bg-emerald-950/20 p-3 rounded-lg border border-emerald-500/30">
                  {selectedMitreItem.defensiveMitigation}
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-sky-400 block font-mono text-[11px]">SOC / SIEM DETECTION RULE:</span>
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 font-mono text-xs text-sky-300">
                  {selectedMitreItem.detectionRule}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: OWASP Mobile Top 10 */}
      {activeTab === 'owasp' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                OWASP Mobile Risks ({filteredOwasp.length})
              </span>
              <span className="text-xs text-sky-400 font-mono">MASVS / 2024</span>
            </div>

            <div className="space-y-2">
              {filteredOwasp.map((o) => (
                <button
                  key={o.code}
                  type="button"
                  onClick={() => setSelectedOwaspCode(o.code)}
                  className={`w-full text-left rounded-lg border p-3.5 transition-colors cursor-pointer space-y-1 ${
                    selectedOwaspCode === o.code
                      ? 'border-sky-500 bg-sky-950/25'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-200">{o.title}</span>
                    <span className="font-mono text-sky-400 text-[11px]">{o.code}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span>{o.masvsDomain}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                <span>{selectedOwaspItem.code}</span>
                <span>·</span>
                <span>{selectedOwaspItem.masvsDomain}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-100 mt-1">{selectedOwaspItem.title}</h3>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-300 leading-relaxed">{selectedOwaspItem.summary}</p>

              <div className="space-y-2">
                <span className="font-semibold text-rose-400 block font-mono text-[11px]">VULNERABLE IMPLEMENTATION PATTERN:</span>
                <pre className="rounded-lg border border-rose-500/30 bg-rose-950/15 p-3.5 font-mono text-xs text-rose-200 overflow-x-auto">
                  {selectedOwaspItem.vulnerableCodeExample}
                </pre>
              </div>

              <div className="space-y-2">
                <span className="font-semibold text-emerald-400 block font-mono text-[11px]">HARDENED REMEDIATION PATTERN:</span>
                <pre className="rounded-lg border border-emerald-500/30 bg-emerald-950/15 p-3.5 font-mono text-xs text-emerald-200 overflow-x-auto">
                  {selectedOwaspItem.secureCodeExample}
                </pre>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 text-slate-300 space-y-1">
                <span className="font-semibold text-slate-200 block text-[11px]">ENGINEERING RECOMMENDATION:</span>
                <p className="leading-relaxed">{selectedOwaspItem.remediationGuide}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Cyber Tool Arsenal */}
      {activeTab === 'tools' && (
        <div className="space-y-5">
          {/* Tool Category Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Network & Wireless', 'Proxy & API', 'Dynamic & Memory', 'Reverse Engineering', 'Forensics & Crypto'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedToolCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedToolCategory === cat
                      ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                      : 'border-slate-800 bg-[#111827] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTools.map((tool) => (
              <div
                key={tool.name}
                className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-3.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-sky-400">{tool.category}</span>
                    <span className="text-slate-500 text-[11px]">{tool.license}</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-100">{tool.name}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{tool.description}</p>

                  <div className="pt-1 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-300 block">KEY CAPABILITIES:</span>
                    <ul className="text-xs text-slate-400 space-y-0.5">
                      {tool.keyFeatures.map((f, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <span className="h-1 w-1 rounded-full bg-sky-400 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-slate-400">PRACTICAL USAGE:</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(tool.exampleCommand, `tool-${tool.name}`)}
                      className="inline-flex items-center gap-1 font-mono text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      {copiedKey === `tool-${tool.name}` ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      {copiedKey === `tool-${tool.name}` ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2.5 font-mono text-[11px] text-sky-300 overflow-x-auto">
                    {tool.exampleCommand}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
