import { LevelChallenge } from '../types/lab';

export const LEARNING_LEVELS: LevelChallenge[] = [
  {
    id: 'level-1-foundations',
    levelNumber: 1,
    tier: 'Small',
    rankTitle: 'Apprentice Analyst',
    title: 'Level 1 Challenge: Public Hotspot Triage',
    xpReward: 150,
    moduleXp: 100,
    moduleIds: [
      'open-wifi-sniffing',
      'smishing-link-analysis',
      'lockscreen-exposure',
      'wifi-privacy-blocking',
    ],
    scenarioBrief:
      'A traveler connects to a café hotspot, receives an urgent parcel SMS, and leaves lockscreen previews enabled. Identify the combined risk chain.',
    evidenceLines: [
      'Wi-Fi: "Cafe_Free_Guest" (OPEN, no WPA2/WPA3)',
      'SMS: "Confirm delivery: https://parcel-alert.quick-verify.test/id"',
      'Lockscreen: Showing full 6-digit login code while device sits on table',
    ],
    question:
      'Which defensive sequence closes all three beginner exposure vectors at once?',
    options: [
      'Enable VPN + HTTPS-only, verify registered domain ("quick-verify.test") instead of trusting the SMS, and redact lockscreen notifications',
      'Lower screen brightness, reply STOP to the SMS, and turn off Airplane Mode',
      'Rename the phone Bluetooth ID and clear browser bookmarks',
    ],
    correctIndex: 0,
    debrief:
      'Correct. Combining encrypted transport, domain verification, and lockscreen redaction stops passive sniffing, smishing, and shoulder-surf code theft.',
  },
  {
    id: 'level-2-app-surface',
    levelNumber: 2,
    tier: 'Intermediate',
    rankTitle: 'Junior App Auditor',
    title: 'Level 2 Challenge: Rogue Utility & Token Leak',
    xpReward: 200,
    moduleXp: 150,
    moduleIds: [
      'overprivileged-permissions',
      'cleartext-local-storage',
      'deep-link-hijacking',
      'dns-sinkhole-adblock',
    ],
    scenarioBrief:
      'During an app security review, a shopping beta app and a utility tool exhibit three OWASP MASVS violations.',
    evidenceLines: [
      'Manifest: com.utility.brighttorch requests READ_CONTACTS + RECORD_AUDIO',
      'Storage: /shared_prefs.xml contains auth_refresh_token in plaintext',
      'IPC: walletdemo://transfer accepts parameters without App Link verification',
    ],
    question:
      'Which engineering fix directly addresses the plaintext token storage flaw?',
    options: [
      'Migrate secrets into the hardware-backed Keystore / Keychain and exclude secret stores from backups',
      'Encode the token in Base64 inside the same XML file',
      'Grant the app WRITE_EXTERNAL_STORAGE so it saves to SD card',
    ],
    correctIndex: 0,
    debrief:
      'Correct. Base64 is reversible encoding, not encryption; hardware-backed Keystore/Keychain keys isolate secrets from offline extraction.',
  },
  {
    id: 'level-3-transport-bridge',
    levelNumber: 3,
    tier: 'Elevated',
    rankTitle: 'Network & Bridge Specialist',
    title: 'Level 3 Challenge: Rogue Proxy & Open Debug Port',
    xpReward: 250,
    moduleXp: 200,
    moduleIds: [
      'mitm-captive-portal',
      'certificate-pinning',
      'adb-network-bridge',
      'wpa3-pmf-deauth-blocking',
      'wifi-deauth-rogue-ap-sim',
    ],
    scenarioBrief:
      'A QA test handset on an airport Wi-Fi network shows an open debug port and accepts an untrusted inspection proxy certificate.',
    evidenceLines: [
      'RF Scan: Two routers broadcasting "Airport_WiFi" (stronger twin BSSID detected)',
      'TLS Audit: App trusts user-installed proxy CA with no SPKI pinning',
      'Port Probe: TCP port 5555 open on 10.0.42.64 (Wireless ADB active)',
    ],
    question:
      'What is the highest-priority combination to defeat both silent proxy interception and LAN bridge takeover?',
    options: [
      'Disable wireless ADB + revoke debug keys, enforce system CAs with dual SPKI pinning, and turn on Private DNS (DoT)',
      'Allow SSL error callbacks to proceed silently so users do not see warnings',
      'Switch port 5555 to port 5556 while keeping user CAs trusted in release builds',
    ],
    correctIndex: 0,
    debrief:
      'Correct. Turning off network debugging eliminates LAN shell access, while strict TLS + SPKI pinning + DoT block Evil Twin interception.',
  },
  {
    id: 'level-4-zero-trust',
    levelNumber: 4,
    tier: 'High',
    rankTitle: 'Principal Mobile Defender',
    title: 'Level 4 Challenge: Unpatched Firmware & Sideload Defense',
    xpReward: 350,
    moduleXp: 250,
    moduleIds: [
      'outdated-cve-patch',
      'sideload-binary-escalation',
      'zero-trust-hardening',
      'wids-nac-zero-trust-wifi',
    ],
    scenarioBrief:
      'An enterprise handset is 30+ months behind on security patches and a user attempts to install a browser-downloaded updater requesting Accessibility permissions.',
    evidenceLines: [
      'Firmware: Patch level 2024-03 (2 simulated high-severity media/driver CVEs)',
      'Installer: Self-signed APK downloaded outside verified store',
      'Capability Request: BIND_ACCESSIBILITY_SERVICE (read screen contents)',
    ],
    question:
      'Which Zero-Trust enforcement strategy protects the device across silicon, OS, and application layers?',
    options: [
      'Block unknown sideloads, restrict Accessibility bindings, apply signed OTA patches, and enforce Verified Boot + Hardware Attestation',
      'Grant Accessibility only once so the updater finishes patching the kernel',
      'Unlock the bootloader so third-party installers can overwrite system partitions',
    ],
    correctIndex: 0,
    debrief:
      'Correct. Verified Boot, signed OTA updates, blocked untrusted sideloads, and hardware attestation maintain full defense-in-depth.',
  },
];

export function getRankForXp(xp: number): string {
  if (xp >= 2000) return 'Principal Mobile Defender';
  if (xp >= 1200) return 'Network & Bridge Specialist';
  if (xp >= 600) return 'Junior App Auditor';
  if (xp >= 100) return 'Apprentice Analyst';
  return 'Trainee Operator';
}
