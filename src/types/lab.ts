export type DifficultyTier = 'Small' | 'Intermediate' | 'Elevated' | 'High';

export type TargetLayer =
  | 'network'
  | 'app'
  | 'storage'
  | 'auth'
  | 'bridge'
  | 'os'
  | 'hardware';

export type WorkspaceMode =
  | 'academy'
  | 'scanner'
  | 'toolkit'
  | 'sandbox'
  | 'soc'
  | 'ctf'
  | 'wargame'
  | 'threatmodel'
  | 'studio'
  | 'library';

export interface SimStep {
  id: string;
  label: string;
  command: string;
  explanation: string;
  basicNote?: string;
  attackerView?: string;
  defenderView?: string;
  terminalOutput: string[];
  impactSummary: string;
}

export interface QuizCheck {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CurriculumModule {
  id: string;
  numberLabel: string;
  tier: DifficultyTier;
  category: string;
  title: string;
  durationMinutes: number;
  owaspRef: string;
  targetLayer: TargetLayer;
  summary: string;
  visualDiagramType: 'architecture' | 'network' | 'enclave';
  steps: SimStep[];
  defenseTitle: string;
  defenseExplanation: string;
  defenseCommand: string;
  defenseOutput: string[];
  quiz: QuizCheck;
}

export interface LevelChallenge {
  id: string;
  levelNumber: number;
  tier: DifficultyTier;
  rankTitle: string;
  title: string;
  xpReward: number;
  moduleXp: number;
  scenarioBrief: string;
  evidenceLines: string[];
  question: string;
  options: string[];
  correctIndex: number;
  debrief: string;
  moduleIds: string[];
}

export interface VirtualAppItem {
  name: string;
  packageId: string;
  permissions: string[];
  riskFlag: 'Nominal' | 'Over-privileged' | 'Unsigned';
  cleartextStorage: boolean;
}

export interface VirtualControlState {
  id: string;
  layer: TargetLayer;
  label: string;
  vulnerableDetail: string;
  hardenedDetail: string;
  hardened: boolean;
}

export interface SandboxPhoneProfile {
  id: string;
  deviceName: string;
  tierLabel: DifficultyTier;
  osBuild: string;
  mockIp: string;
  wifiSsid: string;
  description: string;
  apps: VirtualAppItem[];
  controls: VirtualControlState[];
  isCustom?: boolean;
  customLogTrail?: string[];
}

export interface TerminalEntry {
  id: string;
  kind: 'command' | 'info' | 'finding' | 'defense' | 'error';
  text: string;
  timestamp: string;
}

export interface DefenseReference {
  id: string;
  title: string;
  organization: string;
  scope: string;
  summary: string;
  keyTakeaways: string[];
  relatedModuleId: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  tier: DifficultyTier;
  layer: TargetLayer;
  basicDefinition: string;
  technicalDetail: string;
  defenseMitigation: string;
}

export type ScanStageId = 'fingerprint' | 'network' | 'applications' | 'correlation';

export type FindingSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type ScanDepthMode = 'quick' | 'standard' | 'deep';

export interface ScannerFinding {
  id: string;
  stage: ScanStageId;
  layer: TargetLayer;
  severity: FindingSeverity;
  title: string;
  standardRef: string;
  detectedArtifact: string;
  howAnalyzed: string;
  whyItMatters: string;
  remediationStep: string;
  remediated: boolean;
}

export interface ScannerStageBlueprint {
  id: ScanStageId;
  stepNumber: number;
  title: string;
  probeCommand: string;
  purpose: string;
  whatAnalyzerChecks: string[];
}

export interface ScannerTargetDevice {
  id: string;
  name: string;
  environmentTag: string;
  osLabel: string;
  patchDate: string;
  ipAddress: string;
  wifiNetwork: string;
  summary: string;
  findings: ScannerFinding[];
}

export interface SimulatedPacket {
  id: string;
  timestamp: string;
  src: string;
  dst: string;
  protocol: 'HTTP' | 'DNS' | 'TLS 1.3' | 'ADB-TCP';
  summary: string;
  cleartextPayload: string;
  encryptedPayload: string;
  protectedBy: ('wifi' | 'tls' | 'dns' | 'vpn')[];
  riskNote: string;
}

export interface SmishingPreset {
  id: string;
  label: string;
  sender: string;
  message: string;
  url: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
}

export interface ThreatAdvisory {
  id: string;
  cveId: string;
  title: string;
  severity: FindingSeverity;
  cvssScore: number;
  cvssVector: string;
  layer: TargetLayer;
  affectedComponent: string;
  attackVector: 'Network' | 'Adjacent Wi-Fi' | 'Local IPC' | 'Physical';
  privilegesRequired: 'None' | 'Low' | 'High';
  userInteraction: 'None' | 'Required';
  exploitMaturity: 'Conceptual PoC' | 'Simulated Lab Drill' | 'Active Pattern';
  basicSummary: string;
  exploitMechanics: string[];
  mitigationSteps: string[];
  standardRef: string;
}

export interface ThreatFeedEvent {
  instanceId: string;
  receivedAt: string;
  advisory: ThreatAdvisory;
  mitigated: boolean;
}

export interface SocLogEntry {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceIp: string;
  layer: TargetLayer;
  severity: 'Critical' | 'Warning' | 'Nominal';
  source: 'kernel' | 'logcat' | 'netmon' | 'enclave';
  message: string;
}

export interface SocPersistenceArtifact {
  id: string;
  deviceId: string;
  packageId: string;
  hookType: string;
  layer: TargetLayer;
  indicator: string;
  quarantined: boolean;
}

export interface SocIncidentDevice {
  id: string;
  deviceName: string;
  mockIp: string;
  osBuild: string;
  batteryAnomalyPct: number;
  outboundKbPerMin: number;
  isolated: boolean;
  alertHeadline: string;
  timelineEvents: {
    order: number;
    phase: string;
    detail: string;
  }[];
  timelineShuffleOrder: number[];
}

export interface CtfChallenge {
  id: string;
  code: string;
  title: string;
  tier: DifficultyTier;
  modeTag: 'Red Recon' | 'Forensics' | 'Blue Containment';
  points: number;
  recommendedMinutes: number;
  layer: TargetLayer;
  brief: string;
  artifacts: {
    label: string;
    content: string;
  }[];
  hints: string[];
  flag: string;
  mitreRef: string;
  owaspRef: string;
  debriefSteps: string[];
  isCustom?: boolean;
}

export interface CtfLeaderboardEntry {
  id: string;
  callsign: string;
  points: number;
  solvedCount: number;
  rankLabel: string;
  isCurrentUser?: boolean;
}

export interface WarGameAdversary {
  id: string;
  name: string;
  tier: DifficultyTier;
  targetDeviceName: string;
  targetIp: string;
  tickExfilBase: number;
  summary: string;
  initialExposedLayers: TargetLayer[];
  attackPriority: TargetLayer[];
}

export interface WarGameDefenseAction {
  id: string;
  layer: TargetLayer;
  label: string;
  shortAction: string;
  countermeasureText: string;
}

export interface WarGameTimelineEvent {
  id: string;
  tick: number;
  timestamp: string;
  actor: 'Red Engine' | 'Blue Defender' | 'System';
  layer: TargetLayer | 'subnet';
  outcome: 'Breached' | 'Blocked' | 'Hardened' | 'Contained' | 'Info';
  mitreRef: string;
  detail: string;
}

export type StrideCategory =
  | 'Spoofing'
  | 'Tampering'
  | 'Repudiation'
  | 'Information Disclosure'
  | 'Denial of Service'
  | 'Elevation of Privilege';

export interface ThreatModelOption {
  id: string;
  label: string;
  level: 'Vulnerable' | 'Baseline' | 'Hardened';
  riskScore: number;
  summary: string;
  strideImpacts: StrideCategory[];
  masvsRef: string;
  recommendation: string;
}

export interface ThreatModelNodeSpec {
  id: string;
  layer: TargetLayer;
  nodeTitle: string;
  componentRole: string;
  options: ThreatModelOption[];
}

export interface CustomScenarioBundle {
  schemaVersion: string;
  exportedAt: string;
  devices: SandboxPhoneProfile[];
  ctfChallenges: CtfChallenge[];
}

