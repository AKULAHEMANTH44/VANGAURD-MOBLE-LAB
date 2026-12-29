import { ThreatModelNodeSpec } from '../types/lab';

export const THREAT_MODEL_NODES: ThreatModelNodeSpec[] = [
  {
    id: 'node-network',
    layer: 'network',
    nodeTitle: 'Wi-Fi Radio, DNS Blocking & Edge Network',
    componentRole: '802.11w PMF, WIDS, DNS Sinkhole -> API Gateway',
    options: [
      {
        id: 'net-http',
        label: 'Open Wi-Fi Auto-Join + Legacy WPA2 + Plaintext UDP/53 DNS',
        level: 'Vulnerable',
        riskScore: 30,
        summary: 'Allows 802.11 deauth kicks to Evil-Twin APs, static MAC tracking, DNS hijacking, and HTTP sniffing.',
        strideImpacts: ['Spoofing', 'Tampering', 'Information Disclosure'],
        masvsRef: 'MASVS-NETWORK-1 & 802.11w',
        recommendation: 'Enable WPA3-SAE + 802.11w PMF, per-SSID MAC randomization, DNS sinkhole (DoT), and TLS 1.3.',
      },
      {
        id: 'net-tls',
        label: 'HTTPS TLS 1.3 + MAC Randomization (Default Router DNS)',
        level: 'Baseline',
        riskScore: 12,
        summary: 'Encrypts HTTP bodies and masks probe MACs, though exposed to rogue proxy CAs and cleartext port-53 DNS leaks.',
        strideImpacts: ['Information Disclosure', 'Spoofing'],
        masvsRef: 'MASVS-NETWORK-1',
        recommendation: 'Add Dual SPKI pinning, WIDS rogue-BSSID blocking, and encrypted DoT DNS sinkholing.',
      },
      {
        id: 'net-pinned',
        label: 'WPA3-PMF + 802.1X WIDS + DNS Sinkhole (DoT) + Dual SPKI Pinning',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Blocks deauth floods, Evil-Twin auto-join, C2 DNS resolution, and active proxy CA impersonation.',
        strideImpacts: [],
        masvsRef: 'MASVS-NETWORK-2 & Zero-Trust Wi-Fi',
        recommendation: 'Architecture meets OWASP MASVS transport and wireless blocking targets.',
      },
    ],
  },
  {
    id: 'node-app',
    layer: 'app',
    nodeTitle: 'App Sandbox & IPC Boundary',
    componentRole: 'Intents, Deep Links & Permissions',
    options: [
      {
        id: 'app-open',
        label: 'Custom URI Scheme + Broad Runtime Permissions',
        level: 'Vulnerable',
        riskScore: 26,
        summary: 'Any third-party app can hijack custom URI links or abuse excess camera/contacts grants.',
        strideImpacts: ['Spoofing', 'Elevation of Privilege', 'Information Disclosure'],
        masvsRef: 'MASVS-PLATFORM-1',
        recommendation: 'Switch to verified HTTPS App Links and enforce least-privilege permission prompts.',
      },
      {
        id: 'app-standard',
        label: 'Scoped Permissions + Internal Intent Checks',
        level: 'Baseline',
        riskScore: 10,
        summary: 'Limits excess permissions, but deep links still require domain association verification.',
        strideImpacts: ['Tampering'],
        masvsRef: 'MASVS-PLATFORM-2',
        recommendation: 'Publish assetlinks.json / apple-app-site-association and block unknown sideload Accessibility hooks.',
      },
      {
        id: 'app-hardened',
        label: 'Verified HTTPS App Links + Least-Privilege Sandbox',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Eliminates intent spoofing and prevents background sensor/contact harvesting.',
        strideImpacts: [],
        masvsRef: 'MASVS-PLATFORM-1 & 2',
        recommendation: 'Architecture satisfies MASVS platform isolation.',
      },
    ],
  },
  {
    id: 'node-storage',
    layer: 'storage',
    nodeTitle: 'Local Storage & Token Vault',
    componentRole: 'Credentials, Cache & Backups',
    options: [
      {
        id: 'sto-plain',
        label: 'Plaintext SharedPreferences + allowBackup=true',
        level: 'Vulnerable',
        riskScore: 28,
        summary: 'Exposes refresh tokens and PII to unencrypted device backups or debug dumps.',
        strideImpacts: ['Information Disclosure', 'Tampering'],
        masvsRef: 'MASVS-STORAGE-1',
        recommendation: 'Move secrets to Android Keystore / iOS Keychain and set allowBackup="false".',
      },
      {
        id: 'sto-sqlite',
        label: 'App-Private Encrypted File (Software Key)',
        level: 'Baseline',
        riskScore: 10,
        summary: 'Protects against casual file reads, but software keys can be extracted on rooted hardware.',
        strideImpacts: ['Information Disclosure'],
        masvsRef: 'MASVS-CRYPTO-1',
        recommendation: 'Bind AES-256-GCM wrapping keys inside non-exportable hardware enclave storage.',
      },
      {
        id: 'sto-keystore',
        label: 'Hardware Keystore AES-256-GCM + Backups Disabled',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Cryptographic keys stay non-exportable inside silicon TEE/StrongBox.',
        strideImpacts: [],
        masvsRef: 'MASVS-STORAGE-1 & CRYPTO-1',
        recommendation: 'Architecture satisfies MASVS secure storage standards.',
      },
    ],
  },
  {
    id: 'node-auth',
    layer: 'auth',
    nodeTitle: 'Identity & Lockscreen Gate',
    componentRole: 'Authentication & Session Continuity',
    options: [
      {
        id: 'auth-sms',
        label: 'SMS OTP + 4-Digit PIN + Full Lockscreen Previews',
        level: 'Vulnerable',
        riskScore: 24,
        summary: 'Susceptible to smishing phishing links, SIM-swap interception, and lockscreen shoulder surfing.',
        strideImpacts: ['Spoofing', 'Repudiation'],
        masvsRef: 'MASVS-AUTH-1',
        recommendation: 'Adopt origin-bound FIDO2 Passkeys and redact sensitive lockscreen alerts.',
      },
      {
        id: 'auth-bio',
        label: 'App Biometric Prompt + Password Fallback',
        level: 'Baseline',
        riskScore: 9,
        summary: 'Improves local unlock UX, but password fallback still remains phishable via lookalike domains.',
        strideImpacts: ['Spoofing'],
        masvsRef: 'MASVS-AUTH-2',
        recommendation: 'Bind BiometricPrompt to a CryptoObject and transition recovery to FIDO2 Passkeys.',
      },
      {
        id: 'auth-fido',
        label: 'FIDO2 Passkey + CryptoObject Biometrics + Redacted Lock',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Phishing-resistant origin verification with non-repudiable cryptographic sign-in.',
        strideImpacts: [],
        masvsRef: 'MASVS-AUTH-1 & 2',
        recommendation: 'Architecture meets Zero-Trust identity verification.',
      },
    ],
  },
  {
    id: 'node-bridge',
    layer: 'bridge',
    nodeTitle: 'Debug & Diagnostic Bridge',
    componentRole: 'ADB TCP/5555 & USB Debug Policy',
    options: [
      {
        id: 'br-open',
        label: 'Wireless ADB Port 5555 Open on LAN',
        level: 'Vulnerable',
        riskScore: 28,
        summary: 'Allows any peer on local Wi-Fi to attach a debug shell, read logs, and pull unencrypted files.',
        strideImpacts: ['Tampering', 'Elevation of Privilege', 'Information Disclosure'],
        masvsRef: 'MASVS-RESILIENCE-1',
        recommendation: 'Disable wireless/USB debug ports immediately and clear authorized host keys.',
      },
      {
        id: 'br-usb',
        label: 'USB Debug Enabled While Unlocked',
        level: 'Baseline',
        riskScore: 10,
        summary: 'Blocks remote LAN port 5555 scanning, though physical cable access when unlocked exposes ADB.',
        strideImpacts: ['Elevation of Privilege'],
        masvsRef: 'MASVS-RESILIENCE-2',
        recommendation: 'Require developer mode off in production and lock ADB pairing behind strict timeouts.',
      },
      {
        id: 'br-locked',
        label: 'Debug Interfaces Locked & Host Keys Revoked',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Closes wireless port 5555 and disables unauthorized ADB shell attachment.',
        strideImpacts: [],
        masvsRef: 'MASVS-RESILIENCE-1 & 2',
        recommendation: 'Debug bridge surface verified closed.',
      },
    ],
  },
  {
    id: 'node-os',
    layer: 'os',
    nodeTitle: 'OS Runtime & Patch Posture',
    componentRole: 'Kernel, Native Parsers & Memory Defense',
    options: [
      {
        id: 'os-lag',
        label: 'Unpatched Legacy Build (>12 Months Lag)',
        level: 'Vulnerable',
        riskScore: 25,
        summary: 'Leaves known MediaCodec, WebView, and binder elevation vulnerabilities exploitable.',
        strideImpacts: ['Elevation of Privilege', 'Denial of Service'],
        masvsRef: 'MASVS-CODE-4',
        recommendation: 'Enforce current OTA patch baseline and compile native libraries with ASLR/MTE.',
      },
      {
        id: 'os-quarterly',
        label: 'Quarterly Patch Cadence + Standard ASLR',
        level: 'Baseline',
        riskScore: 8,
        summary: 'Reduces exposure window, though high-severity zero-day parser gaps can persist for weeks.',
        strideImpacts: ['Denial of Service'],
        masvsRef: 'MASVS-CODE-4',
        recommendation: 'Require monthly security bulletins and Memory Tagging Extensions where supported.',
      },
      {
        id: 'os-current',
        label: 'Current Signed OTA + Hardware MTE / Full ASLR',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Minimizes memory corruption and native parser exploitation vectors.',
        strideImpacts: [],
        masvsRef: 'MASVS-CODE-4 & RESILIENCE-1',
        recommendation: 'OS runtime integrity baseline hardened.',
      },
    ],
  },
  {
    id: 'node-hardware',
    layer: 'hardware',
    nodeTitle: 'Hardware Enclave & Silicon Root',
    componentRole: 'Bootloader Lock & Key Attestation',
    options: [
      {
        id: 'hw-open',
        label: 'Unlocked Bootloader + Software Integrity Only',
        level: 'Vulnerable',
        riskScore: 28,
        summary: 'Permits unsigned partition boots, OS downgrade tampering, and forged root checks.',
        strideImpacts: ['Tampering', 'Elevation of Privilege', 'Repudiation'],
        masvsRef: 'MASVS-RESILIENCE-1',
        recommendation: 'Lock bootloader, enforce dm-verity Verified Boot, and verify silicon Key Attestation.',
      },
      {
        id: 'hw-locked',
        label: 'Locked Bootloader + Client Root Heuristic',
        level: 'Baseline',
        riskScore: 10,
        summary: 'Protects boot partitions, though client-side root heuristics lack cryptographic server proof.',
        strideImpacts: ['Tampering'],
        masvsRef: 'MASVS-RESILIENCE-2',
        recommendation: 'Upgrade to server-verified Hardware Key Attestation (MEETS_STRONG_INTEGRITY).',
      },
      {
        id: 'hw-attest',
        label: 'Verified Boot GREEN + Silicon Key Attestation',
        level: 'Hardened',
        riskScore: 0,
        summary: 'Hardware-backed boot integrity verified cryptographically by silicon root key.',
        strideImpacts: [],
        masvsRef: 'MASVS-RESILIENCE-1 & 2',
        recommendation: 'Full silicon root-of-trust verified.',
      },
    ],
  },
];

export interface AttackTreeEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  technique: string;
  pathIds: string[];
}

export interface MultiVectorAttackPath {
  id: string;
  name: string;
  severityLabel: string;
  summary: string;
  nodeSequence: string[];
}

export const ATTACK_TREE_EDGES: AttackTreeEdge[] = [
  {
    id: 'edge-net-app',
    fromNodeId: 'node-network',
    toNodeId: 'node-app',
    technique: 'MitM Traffic / Malicious Payload Injection',
    pathIds: ['path-hotspot-exfil'],
  },
  {
    id: 'edge-auth-app',
    fromNodeId: 'node-auth',
    toNodeId: 'node-app',
    technique: 'Smishing Link / Hijacked Deep-Link Auth',
    pathIds: ['path-phish-escalation'],
  },
  {
    id: 'edge-app-storage',
    fromNodeId: 'node-app',
    toNodeId: 'node-storage',
    technique: 'Over-Privileged Read of Unencrypted Tokens',
    pathIds: ['path-hotspot-exfil'],
  },
  {
    id: 'edge-app-os',
    fromNodeId: 'node-app',
    toNodeId: 'node-os',
    technique: 'Unsigned Accessibility Hook -> Parser CVE',
    pathIds: ['path-phish-escalation'],
  },
  {
    id: 'edge-bridge-storage',
    fromNodeId: 'node-bridge',
    toNodeId: 'node-storage',
    technique: 'ADB Port 5555 Pull of shared_prefs.xml',
    pathIds: ['path-bridge-takeover'],
  },
  {
    id: 'edge-bridge-os',
    fromNodeId: 'node-bridge',
    toNodeId: 'node-os',
    technique: 'Remote Debug Shell -> Kernel Privilege Probe',
    pathIds: ['path-bridge-takeover'],
  },
  {
    id: 'edge-os-hardware',
    fromNodeId: 'node-os',
    toNodeId: 'node-hardware',
    technique: 'Kernel Foothold -> Unsigned Boot Bypass',
    pathIds: ['path-phish-escalation', 'path-bridge-takeover'],
  },
  {
    id: 'edge-net-auth',
    fromNodeId: 'node-network',
    toNodeId: 'node-auth',
    technique: 'Evil-Twin Deauth + Captive Portal Credential Spoof',
    pathIds: ['path-wifi-rogue'],
  },
  {
    id: 'edge-storage-hardware',
    fromNodeId: 'node-storage',
    toNodeId: 'node-hardware',
    technique: 'Extracted Signing Key -> Attestation Spoof',
    pathIds: ['path-hotspot-exfil', 'path-wifi-rogue'],
  },
];

export const MULTI_VECTOR_ATTACK_PATHS: MultiVectorAttackPath[] = [
  {
    id: 'path-hotspot-exfil',
    name: 'Path A: Open Wi-Fi -> App IPC -> Keystore Exfil',
    severityLabel: 'Network & Storage Vector',
    summary:
      'Unpinned HTTP/DNS feeds malicious payloads into weak IPC links to harvest plaintext tokens.',
    nodeSequence: ['node-network', 'node-app', 'node-storage', 'node-hardware'],
  },
  {
    id: 'path-phish-escalation',
    name: 'Path B: Smishing Auth -> Sideload -> Kernel Root',
    severityLabel: 'Identity & OS Escalation Vector',
    summary:
      'Phished OTPs paired with Accessibility abuse trigger legacy parser CVEs and boot bypass.',
    nodeSequence: ['node-auth', 'node-app', 'node-os', 'node-hardware'],
  },
  {
    id: 'path-bridge-takeover',
    name: 'Path C: LAN Port 5555 -> Dump Prefs -> Boot Bypass',
    severityLabel: 'Remote Debug Pivot Vector',
    summary:
      'Exposed ADB port 5555 dumps unencrypted app preferences and escalates onto unlocked silicon.',
    nodeSequence: ['node-bridge', 'node-os', 'node-hardware'],
  },
  {
    id: 'path-wifi-rogue',
    name: 'Path D: Deauth Flood -> Captive Portal -> Token Replay',
    severityLabel: 'Wireless Evil-Twin Vector',
    summary:
      'Missing 802.11w PMF and WIDS allow deauth kicks onto rogue hotspots to phish sessions and tamper with storage.',
    nodeSequence: ['node-network', 'node-auth', 'node-app', 'node-storage', 'node-hardware'],
  },
];

export const STRIDE_DEFINITIONS: Record<
  'Spoofing' | 'Tampering' | 'Repudiation' | 'Information Disclosure' | 'Denial of Service' | 'Elevation of Privilege',
  string
> = {
  Spoofing: 'Impersonating a trusted domain, sender, app deep link, or client identity.',
  Tampering: 'Modifying network payloads, local preferences, IPC intents, or OS boot partitions.',
  Repudiation: 'Performing actions without verifiable cryptographic proof or audit trail.',
  'Information Disclosure': 'Leaking credentials, PII, or telemetry via cleartext traffic or unencrypted storage.',
  'Denial of Service': 'Crashing parsers or exhausting battery/network resources on the handset.',
  'Elevation of Privilege': 'Gaining Accessibility control, debug shell (ADB), or kernel access beyond app bounds.',
};
