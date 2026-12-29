import {
  TargetLayer,
  WarGameAdversary,
  WarGameDefenseAction,
} from '../types/lab';

export const WARGAME_ADVERSARIES: WarGameAdversary[] = [
  {
    id: 'wg-hotspot',
    name: 'Hotspot Session Opportunist',
    tier: 'Small',
    targetDeviceName: 'NovaPhone S12 (10.0.42.18)',
    targetIp: '10.0.42.18',
    tickExfilBase: 9,
    summary:
      'Sniffs open cafe Wi-Fi for plaintext HTTP headers, probes over-privileged utility apps, and reads lockscreen 2FA previews.',
    initialExposedLayers: ['network', 'app', 'auth'],
    attackPriority: ['network', 'auth', 'app', 'storage', 'bridge', 'os', 'hardware'],
  },
  {
    id: 'wg-lan-bridge',
    name: 'LAN Debug & Keystore Intruder',
    tier: 'Elevated',
    targetDeviceName: 'Pixel-Mock 7 Dev (10.0.42.64)',
    targetIp: '10.0.42.64',
    tickExfilBase: 12,
    summary:
      'Scans local subnet 10.0.42.0/24 for open wireless ADB port 5555, dumps plaintext shared_prefs tokens, and attempts proxy MITM.',
    initialExposedLayers: ['bridge', 'storage', 'network', 'app', 'os'],
    attackPriority: ['bridge', 'storage', 'network', 'app', 'os', 'auth', 'hardware'],
  },
  {
    id: 'wg-apt-7layer',
    name: 'Full-Stack 7-Layer APT Operator',
    tier: 'High',
    targetDeviceName: 'ApexOS Enterprise (10.0.42.99)',
    targetIp: '10.0.42.99',
    tickExfilBase: 15,
    summary:
      'Adaptive local state machine chaining DNS redirection, unsigned Accessibility sideloads, unpatched kernel parser CVEs, and unlocked boot checks.',
    initialExposedLayers: ['network', 'app', 'storage', 'auth', 'bridge', 'os', 'hardware'],
    attackPriority: ['network', 'app', 'os', 'storage', 'bridge', 'auth', 'hardware'],
  },
  {
    id: 'wg-evil-twin',
    name: 'Evil-Twin Deauth & Rogue-AP Operator',
    tier: 'Intermediate',
    targetDeviceName: 'NovaPhone S12 Wi-Fi Radio (10.0.42.18)',
    targetIp: '10.0.42.18',
    tickExfilBase: 11,
    summary:
      'Launches forged 802.11 deauth floods, exploits open-SSID auto-join, and hijacks cleartext UDP/53 DNS to intercept session credentials.',
    initialExposedLayers: ['network', 'auth', 'storage', 'app'],
    attackPriority: ['network', 'auth', 'storage', 'app', 'bridge', 'os', 'hardware'],
  },
];

export const WARGAME_DEFENSE_ACTIONS: WarGameDefenseAction[] = [
  {
    id: 'def-network',
    layer: 'network',
    label: 'Enforce WPA3-PMF, WIDS Block, DNS Sinkhole & Pinning',
    shortAction: 'Deploy Wi-Fi & TLS Shield',
    countermeasureText:
      'Enabled 802.11w PMF deauth blocking, WIDS rogue-BSSID quarantine, DNS sinkhole (DoT), and Dual SPKI Pinning.',
  },
  {
    id: 'def-app',
    layer: 'app',
    label: 'Revoke Accessibility & Lock App Sandbox',
    shortAction: 'Quarantine & Lock IPC',
    countermeasureText:
      'Blocked unsigned sideloads, stripped Accessibility hook, and enforced verified HTTPS App Links.',
  },
  {
    id: 'def-storage',
    layer: 'storage',
    label: 'Revoke Tokens & Seal Hardware Keystore',
    shortAction: 'Seal Keystore & Revoke',
    countermeasureText:
      'Invalidated stale refresh tokens and migrated secrets into AES-256-GCM Hardware Keystore.',
  },
  {
    id: 'def-auth',
    layer: 'auth',
    label: 'Enforce FIDO2 Passkeys & Redact Lockscreen',
    shortAction: 'Enforce Passkeys',
    countermeasureText:
      'Enabled FIDO2 hardware passkey verification and redacted sensitive OTP notifications on lockscreen.',
  },
  {
    id: 'def-bridge',
    layer: 'bridge',
    label: 'Close TCP/5555 & Wipe Debug Host Keys',
    shortAction: 'Close Port 5555',
    countermeasureText:
      'Terminated adbd network listener on port 5555 and cleared authorized debug RSA fingerprints.',
  },
  {
    id: 'def-os',
    layer: 'os',
    label: 'Patch Kernel CVEs & Enable Memory Tagging',
    shortAction: 'Apply OTA Patch',
    countermeasureText:
      'Applied signed security patch bulletin (2026-12) and enabled MTE/ASLR exploit mitigations.',
  },
  {
    id: 'def-hardware',
    layer: 'hardware',
    label: 'Lock Bootloader & Verify Silicon Attestation',
    shortAction: 'Verify Silicon Enclave',
    countermeasureText:
      'Restored Verified Boot GREEN state and enforced MEETS_STRONG_INTEGRITY hardware attestation.',
  },
];

export const RED_ENGINE_MOVES: Record<
  TargetLayer,
  {
    stageLabel: string;
    mitreRef: string;
    probeText: string;
    breachText: string;
    blockedText: string;
  }
> = {
  network: {
    stageLabel: 'Wi-Fi Deauth & Network Interception',
    mitreRef: 'MITRE Mobile T1638',
    probeText: 'Red engine fired 802.11 deauth flood, rogue DNS spoof, and cleartext capture probe on wlan0.',
    breachText: 'Device dropped onto Evil-Twin SSID and leaked session headers over unpinned transport.',
    blockedText: 'Probe blocked: 802.11w PMF, WIDS quarantine, DNS Sinkhole (DoT), and Dual SPKI Pinning stopped interception.',
  },
  app: {
    stageLabel: 'Application Persistence',
    mitreRef: 'MITRE Mobile T1417',
    probeText: 'Red engine attempted unsigned Accessibility service bind and deep-link hijack.',
    breachText: 'Over-privileged app hook read foreground UI state and queued covert upload.',
    blockedText: 'Execution denied: App sandbox & verified App Links blocked hook registration.',
  },
  storage: {
    stageLabel: 'Credential Extraction',
    mitreRef: 'MITRE Mobile T1409',
    probeText: 'Red engine queried unencrypted shared_prefs.xml and app backup artifacts.',
    breachText: 'Plaintext refresh token harvested from unencrypted preference store.',
    blockedText: 'Read failed: Tokens sealed in non-exportable AES-256-GCM Hardware Keystore.',
  },
  auth: {
    stageLabel: 'Session Hijacking',
    mitreRef: 'MITRE Mobile T1660',
    probeText: 'Red engine tested lockscreen OTP preview leak and legacy password replay.',
    breachText: 'Captured SMS verification preview used to extend unauthorized session.',
    blockedText: 'Auth rejected: FIDO2 Passkey & redacted lockscreen stopped replay attempt.',
  },
  bridge: {
    stageLabel: 'Remote Debug Pivot',
    mitreRef: 'MITRE Mobile T1420',
    probeText: 'Red engine swept 10.0.42.0/24 for open TCP/5555 wireless ADB daemon.',
    breachText: 'Obtained remote debug shell over exposed LAN port 5555.',
    blockedText: 'Connection refused: Debug bridge closed and host RSA keys revoked.',
  },
  os: {
    stageLabel: 'Kernel & CVE Exploit',
    mitreRef: 'MITRE Mobile T1398',
    probeText: 'Red engine fired simulated MediaCodec / kernel parser CVE payload.',
    breachText: 'Legacy patch lag allowed privilege escalation past OS boundary.',
    blockedText: 'Exploit neutralized: Current signed OTA patch & MTE blocked memory corruption.',
  },
  hardware: {
    stageLabel: 'Root & Boot Integrity',
    mitreRef: 'MITRE Mobile T1401',
    probeText: 'Red engine probed unlocked bootloader partition and forged integrity check.',
    breachText: 'Unsigned boot state bypassed software-only integrity verification.',
    blockedText: 'Tamper blocked: Locked bootloader & silicon attestation verified GREEN.',
  },
};
