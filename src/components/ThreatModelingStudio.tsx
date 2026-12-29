import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  FileCode2,
  Filter,
  GitBranch,
  Layers,
  Lock,
  Network,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import {
  ATTACK_TREE_EDGES,
  MULTI_VECTOR_ATTACK_PATHS,
  STRIDE_DEFINITIONS,
  THREAT_MODEL_NODES,
} from '../data/threatModelData';
import {
  SandboxPhoneProfile,
  StrideCategory,
  ThreatModelOption,
} from '../types/lab';
import { sanitizePlainInput } from '../utils/security';
import ZeroTrustAuditLogger from './ZeroTrustAuditLogger';

interface ThreatModelingStudioProps {
  onUnlockAchievement?: (achievementId: string) => void;
  onDeployToSandbox?: (profile: SandboxPhoneProfile) => void;
  onThreatModelHardened?: (hardened: boolean) => void;
}

const STRIDE_LIST: StrideCategory[] = [
  'Spoofing',
  'Tampering',
  'Repudiation',
  'Information Disclosure',
  'Denial of Service',
  'Elevation of Privilege',
];

function createDefaultSelections(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const node of THREAT_MODEL_NODES) {
    map[node.id] = node.options[1]?.id ?? node.options[0].id;
  }
  return map;
}

export default function ThreatModelingStudio({
  onUnlockAchievement,
  onDeployToSandbox,
  onThreatModelHardened,
}: ThreatModelingStudioProps) {
  const [appName, setAppName] = useState<string>('Vanguard Banking Mobile v2');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(THREAT_MODEL_NODES[0].id);
  const [activePathId, setActivePathId] = useState<string>('all');
  const [nodeSearchQuery, setNodeSearchQuery] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<'all' | ThreatModelOption['level']>('all');
  const [boundaryFilter, setBoundaryFilter] = useState<'all' | 'entry' | 'pivot' | 'vault'>('all');
  const [strideFilter, setStrideFilter] = useState<'all' | StrideCategory>('all');
  const [selections, setSelections] = useState<Record<string, string>>(() =>
    createDefaultSelections()
  );
  const [blueprintMessage, setBlueprintMessage] = useState<string | null>(null);

  const selectedNode = useMemo(
    () =>
      THREAT_MODEL_NODES.find((n) => n.id === selectedNodeId) ??
      THREAT_MODEL_NODES[0],
    [selectedNodeId]
  );

  const chosenOptions = useMemo(() => {
    return THREAT_MODEL_NODES.map((node) => {
      const optId = selections[node.id];
      const option =
        node.options.find((o) => o.id === optId) ?? node.options[0];
      return { node, option };
    });
  }, [selections]);

  const optionByNodeId = useMemo(() => {
    const map: Record<string, ThreatModelOption> = {};
    for (const { node, option } of chosenOptions) {
      map[node.id] = option;
    }
    return map;
  }, [chosenOptions]);

  const pathEvaluations = useMemo(() => {
    return MULTI_VECTOR_ATTACK_PATHS.map((path) => {
      const blockingNode = path.nodeSequence.find(
        (nid) => optionByNodeId[nid]?.level === 'Hardened'
      );
      const vulnerableCount = path.nodeSequence.filter(
        (nid) => optionByNodeId[nid]?.level === 'Vulnerable'
      ).length;
      const blockedNodeMeta = blockingNode
        ? THREAT_MODEL_NODES.find((n) => n.id === blockingNode)
        : undefined;
      return {
        path,
        isOpen: !blockingNode,
        blockedAtLayer: blockedNodeMeta?.layer ?? null,
        blockedAtTitle: blockedNodeMeta?.nodeTitle ?? null,
        vulnerableCount,
      };
    });
  }, [optionByNodeId]);

  const analysis = useMemo(() => {
    const strideHits: Record<StrideCategory, { count: number; refs: string[] }> = {
      Spoofing: { count: 0, refs: [] },
      Tampering: { count: 0, refs: [] },
      Repudiation: { count: 0, refs: [] },
      'Information Disclosure': { count: 0, refs: [] },
      'Denial of Service': { count: 0, refs: [] },
      'Elevation of Privilege': { count: 0, refs: [] },
    };

    let totalRisk = 0;
    let vulnerableNodes = 0;
    let hardenedNodes = 0;

    for (const { node, option } of chosenOptions) {
      totalRisk += option.riskScore;
      if (option.level === 'Vulnerable') vulnerableNodes += 1;
      if (option.level === 'Hardened') hardenedNodes += 1;
      for (const s of option.strideImpacts) {
        strideHits[s].count += 1;
        strideHits[s].refs.push(`${node.nodeTitle} (${option.masvsRef})`);
      }
    }

    const postureLabel =
      vulnerableNodes > 0
        ? 'High Exposure — Redesign Required'
        : hardenedNodes === THREAT_MODEL_NODES.length
        ? 'Zero-Trust Hardened Blueprint'
        : 'Baseline — Harden Remaining Boundaries';

    return {
      totalRisk,
      vulnerableNodes,
      hardenedNodes,
      strideHits,
      postureLabel,
    };
  }, [chosenOptions]);

  const boundaryByLayer: Record<string, 'entry' | 'pivot' | 'vault'> = {
    network: 'entry',
    auth: 'entry',
    bridge: 'entry',
    app: 'pivot',
    os: 'pivot',
    storage: 'vault',
    hardware: 'vault',
  };

  const levelCounts = useMemo(() => {
    const counts = { Vulnerable: 0, Baseline: 0, Hardened: 0 };
    for (const { option } of chosenOptions) {
      counts[option.level] += 1;
    }
    return counts;
  }, [chosenOptions]);

  const filteredChosenOptions = useMemo(() => {
    const query = nodeSearchQuery.trim().toLowerCase();
    return chosenOptions.filter(({ node, option }) => {
      if (levelFilter !== 'all' && option.level !== levelFilter) return false;
      if (boundaryFilter !== 'all' && boundaryByLayer[node.layer] !== boundaryFilter) {
        return false;
      }
      if (strideFilter !== 'all' && !option.strideImpacts.includes(strideFilter)) {
        return false;
      }
      if (!query) return true;
      const haystack = [
        node.layer,
        node.nodeTitle,
        node.componentRole,
        option.label,
        option.masvsRef,
        option.summary,
        option.recommendation,
        ...option.strideImpacts,
        ...node.options.flatMap((o) => [o.label, o.masvsRef]),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [chosenOptions, nodeSearchQuery, levelFilter, boundaryFilter, strideFilter]);

  const filteredNodeIds = useMemo(
    () => new Set(filteredChosenOptions.map((item) => item.node.id)),
    [filteredChosenOptions]
  );

  const hasPlannerFilters =
    nodeSearchQuery.trim().length > 0 ||
    levelFilter !== 'all' ||
    boundaryFilter !== 'all' ||
    strideFilter !== 'all';

  const resetPlannerFilters = () => {
    setNodeSearchQuery('');
    setLevelFilter('all');
    setBoundaryFilter('all');
    setStrideFilter('all');
  };

  const applyPreset = (preset: 'risky' | 'balanced' | 'hardened') => {
    const next: Record<string, string> = {};
    for (const node of THREAT_MODEL_NODES) {
      if (preset === 'risky') next[node.id] = node.options[0].id;
      else if (preset === 'balanced') next[node.id] = node.options[1].id;
      else next[node.id] = node.options[2].id;
    }
    setSelections(next);
    setBlueprintMessage(null);
    const isHardened = preset === 'hardened';
    onThreatModelHardened?.(isHardened);
    if (isHardened) {
      onUnlockAchievement?.('ach-threat-architect');
    }
  };

  const selectOption = (nodeId: string, option: ThreatModelOption) => {
    setSelections((prev) => {
      const next = { ...prev, [nodeId]: option.id };
      const allHardened = THREAT_MODEL_NODES.every(
        (n) => next[n.id] === n.options[2].id
      );
      onThreatModelHardened?.(allHardened);
      if (allHardened) {
        onUnlockAchievement?.('ach-threat-architect');
      }
      return next;
    });
    setBlueprintMessage(null);
  };

  const deployModelToSandbox = () => {
    if (!onDeployToSandbox) return;
    const cleanName = sanitizePlainInput(appName, 48).trim() || 'ThreatModel Target';
    const netHardened = optionByNodeId['node-network']?.level === 'Hardened';
    const appHardened = optionByNodeId['node-app']?.level === 'Hardened';
    const stoHardened = optionByNodeId['node-storage']?.level === 'Hardened';

    const profile: SandboxPhoneProfile = {
      id: `tm-${Date.now().toString(36)}`,
      deviceName: `${cleanName} (Blueprint)`,
      tierLabel:
        analysis.vulnerableNodes > 0
          ? 'Elevated'
          : analysis.hardenedNodes === THREAT_MODEL_NODES.length
          ? 'High'
          : 'Intermediate',
      osBuild:
        optionByNodeId['node-os']?.level === 'Hardened'
          ? 'VanguardOS 15 · MTE Verified'
          : 'MockOS 14 · Custom Blueprint',
      mockIp: `10.0.42.${150 + (Math.floor(Date.now() / 1000) % 80)}`,
      wifiSsid: netHardened ? 'Vanguard_Corp_8021X (PMF)' : 'Cafe_Free_Guest',
      description: `Synthesized directly from Threat Modeling Studio (${analysis.hardenedNodes}/7 layers hardened, ${analysis.totalRisk} residual risk pts).`,
      isCustom: true,
      apps: [
        {
          name: cleanName,
          packageId: 'com.blueprint.targetapp',
          permissions: appHardened
            ? ['INTERNET']
            : ['INTERNET', 'READ_CONTACTS', 'ACCESS_FINE_LOCATION'],
          riskFlag: appHardened ? 'Nominal' : 'Over-privileged',
          cleartextStorage: !stoHardened,
        },
      ],
      controls: chosenOptions.map(({ node, option }) => ({
        id: `tm-ctrl-${node.layer}`,
        layer: node.layer,
        label: node.nodeTitle,
        vulnerableDetail: `${option.label}: ${option.summary}`,
        hardenedDetail: node.options[2].label,
        hardened: option.level === 'Hardened',
      })),
    };

    onDeployToSandbox(profile);
  };

  const downloadBlueprint = () => {
    const blueprint = {
      appProfile: appName.trim() || 'Custom Mobile Architecture',
      generatedAt: new Date().toISOString(),
      executionMode: '100% Local Browser STRIDE & OWASP MASVS Analyzer',
      overallPosture: analysis.postureLabel,
      residualRiskPoints: analysis.totalRisk,
      nodes: chosenOptions.map(({ node, option }) => ({
        layer: node.layer,
        nodeTitle: node.nodeTitle,
        selectedControl: option.label,
        securityLevel: option.level,
        masvsRef: option.masvsRef,
        strideImpacts: option.strideImpacts,
        hardeningRecommendation: option.recommendation,
      })),
    };
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vanguard-threat-model-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBlueprintMessage('Exported local STRIDE & OWASP MASVS blueprint JSON.');
    onUnlockAchievement?.('ach-threat-architect');
  };

  const getNodeIcon = (layer: string) => {
    if (layer === 'network') return Network;
    if (layer === 'app') return Layers;
    if (layer === 'storage') return FileCode2;
    if (layer === 'auth') return Lock;
    if (layer === 'bridge') return Terminal;
    if (layer === 'os') return Smartphone;
    return Cpu;
  };

  return (
    <section id="threatmodel" className="space-y-8">
      {/* Header + Architecture Presets */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Mobile Threat Modeling &amp; Architecture Builder · STRIDE &amp; OWASP MASVS
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Design Trust Boundaries Before Writing a Single Line of Code
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Configure each mobile architecture node—from TLS pinning and Keystore vaults to
            FIDO2 passkeys and silicon attestation—then inspect live STRIDE threat exposure and
            export a hardened MASVS blueprint.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => applyPreset('risky')}
            className="rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Legacy Risky App
          </button>
          <button
            type="button"
            onClick={() => applyPreset('hardened')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Apply Hardened Blueprint
          </button>
          <button
            type="button"
            onClick={downloadBlueprint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-sky-400" />
            Export JSON
          </button>
          {onDeployToSandbox && (
            <button
              type="button"
              onClick={deployModelToSandbox}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Terminal className="h-3.5 w-3.5" />
              Test in Sandbox
            </button>
          )}
        </div>
      </div>

      {/* App Name + Architecture Summary Strip */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label
            htmlFor="threat-app-name"
            className="block text-xs font-medium text-slate-400 mb-1"
          >
            Target Mobile Architecture Name
          </label>
          <input
            id="threat-app-name"
            type="text"
            value={appName}
            onChange={(e) => setAppName(sanitizePlainInput(e.target.value, 80))}
            className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2 text-xs font-medium text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <div>
            <span className="block text-slate-400">Architecture Posture</span>
            <span
              className={`mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold ${
                analysis.vulnerableNodes > 0
                  ? 'text-rose-400'
                  : analysis.hardenedNodes === THREAT_MODEL_NODES.length
                  ? 'text-emerald-400'
                  : 'text-amber-300'
              }`}
            >
              {analysis.vulnerableNodes > 0 ? (
                <ShieldAlert className="h-4 w-4" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              {analysis.postureLabel}
            </span>
          </div>
          <div>
            <span className="block text-slate-400">Residual Risk Index</span>
            <span className="mt-0.5 block font-mono tabular-nums text-sm font-semibold text-slate-100">
              {analysis.totalRisk} pts · {analysis.hardenedNodes}/
              {THREAT_MODEL_NODES.length} hardened
            </span>
          </div>
        </div>
      </div>

      {blueprintMessage && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{blueprintMessage}</span>
        </div>
      )}

      {/* Visual Attack Tree Dependency Graph Across All 7 Security Layers */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-sky-400" />
              Visual Attack Tree Dependency Graph (7 Security Layers)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Trace how weaknesses chain from entry vectors toward Vault &amp; Root Takeover.
              Click any node to configure its security boundary below.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1 self-start"
            role="tablist"
            aria-label="Filter attack tree vector path"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activePathId === 'all'}
              onClick={() => setActivePathId('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePathId === 'all'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              All Vectors
            </button>
            {MULTI_VECTOR_ATTACK_PATHS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={activePathId === p.id}
                onClick={() => setActivePathId(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePathId === p.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                Vector {String.fromCharCode(65 + idx)}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Directed Dependency Graph */}
        {(() => {
          const NODE_W = 196;
          const NODE_H = 74;
          const coords: Record<string, { x: number; y: number }> = {
            'node-network': { x: 20, y: 28 },
            'node-auth': { x: 20, y: 158 },
            'node-bridge': { x: 20, y: 288 },
            'node-app': { x: 285, y: 78 },
            'node-os': { x: 285, y: 242 },
            'node-storage': { x: 550, y: 78 },
            'node-hardware': { x: 550, y: 242 },
          };
          const goalBox = { x: 808, y: 146, w: 152, h: 98 };
          const anyPathOpen = pathEvaluations.some((pe) => pe.isOpen);

          const renderEdge = (
            key: string,
            x1: number,
            y1: number,
            x2: number,
            y2: number,
            fromLevel: ThreatModelOption['level'],
            toLevel: ThreatModelOption['level'],
            highlighted: boolean,
            dimmed: boolean
          ) => {
            const blocked = fromLevel === 'Hardened' || toLevel === 'Hardened';
            const critical = fromLevel === 'Vulnerable' && toLevel === 'Vulnerable';
            const stroke = blocked
              ? '#10B981'
              : critical
              ? '#FB7185'
              : '#FBBF24';
            const markerId = blocked
              ? 'url(#arrow-blocked)'
              : critical
              ? 'url(#arrow-critical)'
              : 'url(#arrow-partial)';
            const c1x = x1 + (x2 - x1) * 0.5;
            const c2x = x2 - (x2 - x1) * 0.5;
            return (
              <path
                key={key}
                d={`M ${x1} ${y1} C ${c1x} ${y1}, ${c2x} ${y2}, ${x2} ${y2}`}
                fill="none"
                stroke={stroke}
                strokeWidth={highlighted ? 2.8 : 2}
                strokeDasharray={blocked ? '4 5' : critical ? undefined : '7 4'}
                strokeOpacity={dimmed ? 0.22 : blocked ? 0.55 : 0.95}
                markerEnd={markerId}
              />
            );
          };

          return (
            <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3 overflow-x-auto">
              <svg
                viewBox="0 0 980 390"
                className="w-full min-w-[740px] h-auto select-none"
                role="img"
                aria-label="Interactive 7-layer mobile attack tree dependency graph"
              >
                <defs>
                  <marker
                    id="arrow-critical"
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,1 L7,4 L0,7 Z" fill="#FB7185" />
                  </marker>
                  <marker
                    id="arrow-partial"
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,1 L7,4 L0,7 Z" fill="#FBBF24" />
                  </marker>
                  <marker
                    id="arrow-blocked"
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                  >
                    <path d="M0,1 L7,4 L0,7 Z" fill="#10B981" />
                  </marker>
                </defs>

                {/* Column Titles */}
                <text x="20" y="16" fill="#64748B" fontSize="10" fontWeight="600">
                  1. ENTRY VECTORS
                </text>
                <text x="285" y="16" fill="#64748B" fontSize="10" fontWeight="600">
                  2. PIVOT &amp; EXECUTION
                </text>
                <text x="550" y="16" fill="#64748B" fontSize="10" fontWeight="600">
                  3. VAULT &amp; SILICON ROOT
                </text>
                <text x="808" y="16" fill="#64748B" fontSize="10" fontWeight="600">
                  4. OUTCOME
                </text>

                {/* Dependency Edges Across 7 Layers */}
                {ATTACK_TREE_EDGES.map((edge) => {
                  const fromPos = coords[edge.fromNodeId];
                  const toPos = coords[edge.toNodeId];
                  const fromOpt = optionByNodeId[edge.fromNodeId];
                  const toOpt = optionByNodeId[edge.toNodeId];
                  if (!fromPos || !toPos || !fromOpt || !toOpt) return null;
                  const inActivePath =
                    activePathId === 'all' || edge.pathIds.includes(activePathId);
                  const touchesSelected =
                    edge.fromNodeId === selectedNode.id ||
                    edge.toNodeId === selectedNode.id;
                  const sameColumn = fromPos.x === toPos.x;
                  const x1 = sameColumn ? fromPos.x + NODE_W / 2 : fromPos.x + NODE_W;
                  const y1 = sameColumn ? fromPos.y + NODE_H : fromPos.y + NODE_H / 2;
                  const x2 = sameColumn ? toPos.x + NODE_W / 2 : toPos.x - 4;
                  const y2 = sameColumn ? toPos.y - 4 : toPos.y + NODE_H / 2;
                  return renderEdge(
                    edge.id,
                    x1,
                    y1,
                    x2,
                    y2,
                    fromOpt.level,
                    toOpt.level,
                    touchesSelected || (activePathId !== 'all' && inActivePath),
                    activePathId !== 'all' && !inActivePath
                  );
                })}

                {/* Edges from Layer 3 (Storage & Hardware) into Terminal Compromise Goal */}
                {['node-storage', 'node-hardware'].map((nid) => {
                  const pos = coords[nid];
                  const opt = optionByNodeId[nid];
                  if (!pos || !opt) return null;
                  return renderEdge(
                    `goal-${nid}`,
                    pos.x + NODE_W,
                    pos.y + NODE_H / 2,
                    goalBox.x - 4,
                    goalBox.y + goalBox.h / 2,
                    opt.level,
                    anyPathOpen ? 'Vulnerable' : 'Hardened',
                    false,
                    false
                  );
                })}

                {/* 7 Interactive Security Layer Nodes */}
                {THREAT_MODEL_NODES.map((node) => {
                  const pos = coords[node.id];
                  const opt = optionByNodeId[node.id];
                  if (!pos || !opt) return null;
                  const isSelected = node.id === selectedNode.id;
                  const inFilteredPath =
                    activePathId === 'all' ||
                    MULTI_VECTOR_ATTACK_PATHS.find((p) => p.id === activePathId)?.nodeSequence.includes(
                      node.id
                    );
                  const matchesPlanner = !hasPlannerFilters || filteredNodeIds.has(node.id);
                  const nodeVisible = Boolean(inFilteredPath && matchesPlanner);

                  const borderStroke = isSelected
                    ? '#38BDF8'
                    : opt.level === 'Hardened'
                    ? '#10B981'
                    : opt.level === 'Baseline'
                    ? '#F59E0B'
                    : '#F43F5E';

                  const statusFill =
                    opt.level === 'Hardened'
                      ? '#34D399'
                      : opt.level === 'Baseline'
                      ? '#FCD34D'
                      : '#FB7185';

                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${node.nodeTitle} (${opt.level})`}
                      onClick={() => setSelectedNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId(node.id);
                        }
                      }}
                      opacity={nodeVisible ? 1 : 0.28}
                      style={{ cursor: 'pointer' }}
                    >
                      <rect
                        x={pos.x}
                        y={pos.y}
                        width={NODE_W}
                        height={NODE_H}
                        rx={8}
                        fill={isSelected ? '#162032' : '#111827'}
                        stroke={borderStroke}
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                      <text
                        x={pos.x + 12}
                        y={pos.y + 21}
                        fill="#38BDF8"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        [{node.layer}]
                      </text>
                      <text
                        x={pos.x + NODE_W - 12}
                        y={pos.y + 21}
                        textAnchor="end"
                        fill={statusFill}
                        fontSize="10"
                        fontWeight="600"
                      >
                        {opt.level}
                      </text>
                      <text
                        x={pos.x + 12}
                        y={pos.y + 42}
                        fill="#F1F5F9"
                        fontSize="12"
                        fontWeight="600"
                      >
                        {node.nodeTitle.length > 24
                          ? `${node.nodeTitle.slice(0, 23)}…`
                          : node.nodeTitle}
                      </text>
                      <text
                        x={pos.x + 12}
                        y={pos.y + 59}
                        fill="#94A3B8"
                        fontSize="10"
                      >
                        {opt.masvsRef} · Risk +{opt.riskScore}
                      </text>
                    </g>
                  );
                })}

                {/* Terminal Goal Sink Node */}
                <g>
                  <rect
                    x={goalBox.x}
                    y={goalBox.y}
                    width={goalBox.w}
                    height={goalBox.h}
                    rx={10}
                    fill={anyPathOpen ? '#27121A' : '#08251C'}
                    stroke={anyPathOpen ? '#FB7185' : '#10B981'}
                    strokeWidth={1.6}
                  />
                  <text
                    x={goalBox.x + 14}
                    y={goalBox.y + 26}
                    fill={anyPathOpen ? '#FDA4AF' : '#6EE7B7'}
                    fontSize="10"
                    fontWeight="600"
                  >
                    {anyPathOpen ? 'BREACH GOAL OPEN' : 'GOAL CONTAINED'}
                  </text>
                  <text
                    x={goalBox.x + 14}
                    y={goalBox.y + 49}
                    fill="#F8FAFC"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Device &amp; Vault
                  </text>
                  <text
                    x={goalBox.x + 14}
                    y={goalBox.y + 66}
                    fill="#F8FAFC"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Takeover
                  </text>
                  <text
                    x={goalBox.x + 14}
                    y={goalBox.y + 84}
                    fill="#94A3B8"
                    fontSize="10"
                  >
                    {pathEvaluations.filter((p) => p.isOpen).length}/
                    {pathEvaluations.length} chains active
                  </text>
                </g>
              </svg>
            </div>
          );
        })()}

        {/* Graph Legend & Multi-Vector Breach Chain Evaluations */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-rose-400 font-medium">
              <ShieldAlert className="h-3.5 w-3.5" />
              Solid Red: Direct Vulnerable Chain
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
              <AlertTriangle className="h-3.5 w-3.5" />
              Dashed Amber: Partial Baseline Pivot
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              Dotted Emerald: Blocked by Hardened Control
            </span>
          </div>
          <span>Click any layer box in the tree to edit controls</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {pathEvaluations.map(({ path, isOpen, blockedAtLayer, blockedAtTitle }) => (
            <button
              key={path.id}
              type="button"
              onClick={() => setActivePathId(activePathId === path.id ? 'all' : path.id)}
              className={`text-left rounded-lg border p-3.5 space-y-1.5 transition-colors cursor-pointer ${
                activePathId === path.id
                  ? 'border-sky-500/80 bg-[#162032]'
                  : isOpen
                  ? 'border-rose-500/40 bg-rose-950/15 hover:border-rose-400/60'
                  : 'border-emerald-500/30 bg-emerald-950/15 hover:border-emerald-400/50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-sky-400">{path.severityLabel}</span>
                {isOpen ? (
                  <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Path Open
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Blocked at [{blockedAtLayer}]
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-slate-100">{path.name}</p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {isOpen
                  ? path.summary
                  : `Chain neutralized because ${blockedAtTitle} is hardened.`}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Node Planner Search & Filter Toolbar + 7-Layer Node Selector Strip */}
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="threat-node-search" className="sr-only">
                Search security layers, assets, or trust boundaries
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="threat-node-search"
                type="text"
                value={nodeSearchQuery}
                onChange={(e) => setNodeSearchQuery(sanitizePlainInput(e.target.value, 60))}
                placeholder="Search security layers, assets, or trust boundaries (e.g. Keystore, ADB, Intents, MASVS-AUTH)..."
                className="w-full rounded-lg border border-slate-800 bg-[#0B1120] pl-9 pr-9 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              {nodeSearchQuery && (
                <button
                  type="button"
                  onClick={() => setNodeSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-100 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <label htmlFor="threat-boundary-filter" className="sr-only">
                  Filter by trust boundary zone
                </label>
                <Filter className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <select
                  id="threat-boundary-filter"
                  value={boundaryFilter}
                  onChange={(e) =>
                    setBoundaryFilter(
                      e.target.value as 'all' | 'entry' | 'pivot' | 'vault'
                    )
                  }
                  className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Trust Boundaries</option>
                  <option value="entry">Entry Vectors (Network · Auth · Bridge)</option>
                  <option value="pivot">Pivot &amp; Execution (App · OS)</option>
                  <option value="vault">Vault &amp; Silicon Root (Storage · Hardware)</option>
                </select>
              </div>

              <div>
                <label htmlFor="threat-stride-filter" className="sr-only">
                  Filter by active STRIDE exposure
                </label>
                <select
                  id="threat-stride-filter"
                  value={strideFilter}
                  onChange={(e) =>
                    setStrideFilter(e.target.value as 'all' | StrideCategory)
                  }
                  className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2 text-xs text-slate-200 focus:border-sky-500 focus:outline-none cursor-pointer"
                >
                  <option value="all">All STRIDE Categories</option>
                  {STRIDE_LIST.map((cat) => (
                    <option key={cat} value={cat}>
                      Exposed: {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/70">
            <div
              className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1 self-start"
              role="tablist"
              aria-label="Filter layers by security posture"
            >
              {(
                [
                  { id: 'all', label: `All (${THREAT_MODEL_NODES.length})` },
                  { id: 'Vulnerable', label: `Vulnerable (${levelCounts.Vulnerable})` },
                  { id: 'Baseline', label: `Baseline (${levelCounts.Baseline})` },
                  { id: 'Hardened', label: `Hardened (${levelCounts.Hardened})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={levelFilter === tab.id}
                  onClick={() => setLevelFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                    levelFilter === tab.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="font-mono tabular-nums">
                Showing {filteredChosenOptions.length} of {THREAT_MODEL_NODES.length} layers
              </span>
              {hasPlannerFilters && (
                <button
                  type="button"
                  onClick={resetPlannerFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredChosenOptions.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-100">
              No security layers match your current search or filter criteria
            </p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Clear your search query or reset the trust boundary, posture, and STRIDE filters to
              inspect all 7 mobile architecture layers.
            </p>
            <button
              type="button"
              onClick={resetPlannerFilters}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Search &amp; Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredChosenOptions.map(({ node, option }) => {
              const Icon = getNodeIcon(node.layer);
              const layerIndex = THREAT_MODEL_NODES.findIndex((n) => n.id === node.id);
              const active = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer space-y-2 ${
                    active
                      ? 'border-sky-500/80 bg-[#162032]'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-sky-400">
                      <Icon className="h-3.5 w-3.5" />
                      0{layerIndex + 1}. {node.layer}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        option.level === 'Hardened'
                          ? 'text-emerald-400'
                          : option.level === 'Baseline'
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {option.level === 'Hardened' ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {option.level}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100">{node.nodeTitle}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    Boundary: {node.componentRole}
                  </p>
                  <p className="text-xs text-slate-300 line-clamp-2">{option.label}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Split: Selected Node Configuration + Live STRIDE & OWASP MASVS Matrix */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Node Implementation Selector */}
        <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-slate-800/80">
            <p className="text-xs font-mono text-sky-400">
              Configuring Node · {selectedNode.componentRole}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              {selectedNode.nodeTitle}
            </h3>
          </div>

          <div className="space-y-3">
            {selectedNode.options.map((opt) => {
              const selected = selections[selectedNode.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => selectOption(selectedNode.id, opt)}
                  className={`w-full text-left rounded-lg border p-4 space-y-2 transition-colors cursor-pointer ${
                    selected
                      ? 'border-sky-500/80 bg-[#162032]'
                      : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-sky-400">{opt.masvsRef}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        opt.level === 'Hardened'
                          ? 'text-emerald-400'
                          : opt.level === 'Baseline'
                          ? 'text-amber-300'
                          : 'text-rose-400'
                      }`}
                    >
                      {opt.level} · Risk +{opt.riskScore}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100">{opt.label}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{opt.summary}</p>
                  <p className="text-xs text-emerald-300/90">
                    Guidance: {opt.recommendation}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Instant Local STRIDE Matrix + Hardening Checklist */}
        <div className="xl:col-span-6 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                STRIDE Threat Classification Matrix
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live evaluation of threat exposure across every selected trust boundary.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STRIDE_LIST.map((cat) => {
                const hit = analysis.strideHits[cat];
                const exposed = hit.count > 0;
                return (
                  <div
                    key={cat}
                    className={`rounded-lg border p-3.5 space-y-1.5 ${
                      exposed
                        ? 'border-amber-500/40 bg-amber-950/15'
                        : 'border-emerald-500/30 bg-emerald-950/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-100">{cat}</span>
                      <span
                        className={`font-mono tabular-nums font-medium ${
                          exposed ? 'text-amber-300' : 'text-emerald-400'
                        }`}
                      >
                        {exposed ? `${hit.count} gap(s)` : 'Mitigated'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {STRIDE_DEFINITIONS[cat]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-100">
              OWASP MASVS Remediation Blueprint
            </h3>
            {chosenOptions.every(({ option }) => option.level === 'Hardened') ? (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 p-4 text-xs text-emerald-200 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>
                  All 7 security layers meet OWASP MASVS hardened architecture controls.
                  Export the JSON specification to document your baseline.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {chosenOptions
                  .filter(({ option }) => option.level !== 'Hardened')
                  .map(({ node, option }) => (
                    <div
                      key={node.id}
                      className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 text-xs space-y-1"
                    >
                      <p className="font-mono text-sky-400">
                        {node.nodeTitle} · {option.masvsRef}
                      </p>
                      <p className="text-slate-200 leading-relaxed">
                        {option.recommendation}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <ZeroTrustAuditLogger
            chosenOptions={chosenOptions}
            appName={appName}
          />
        </div>
      </div>
    </section>
  );
}
