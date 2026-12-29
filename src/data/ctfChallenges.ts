import { CtfChallenge, CtfLeaderboardEntry } from '../types/lab';

export const CTF_CHALLENGES: CtfChallenge[] = [
  {
    id: 'ctf-1-wifi-token',
    code: 'CTF-01',
    title: 'Cafe Hotspot Plaintext Intercept',
    tier: 'Small',
    modeTag: 'Red Recon',
    points: 150,
    recommendedMinutes: 4,
    layer: 'network',
    brief:
      'A user connected to an unencrypted public Wi-Fi hotspot and sent a legacy HTTP request. Inspect the captured HTTP frame below and decode the Base64 diagnostic marker to recover the flag.',
    artifacts: [
      {
        label: 'Captured HTTP Frame (wlan0)',
        content:
          'GET /api/session HTTP/1.1\nHost: legacy-portal.example\nX-Lab-Marker: VkFOR1VBUkR7aHR0cF9wbGFpbnRleHRfbGVha30=\nConnection: keep-alive',
      },
    ],
    hints: [
      'Look closely at the X-Lab-Marker header value ending with "=".',
      'Decode the Base64 string "VkFOR1VBUkR7aHR0cF9wbGFpbnRleHRfbGVha30=" (you can even use "decode <base64>" in Sandbox or Crypto tab!).',
    ],
    flag: 'VANGUARD{http_plaintext_leak}',
    mitreRef: 'MITRE Mobile T1638 · Adversary-in-the-Middle',
    owaspRef: 'OWASP MASVS-NETWORK-1',
    debriefSteps: [
      'Unencrypted HTTP allows any passive observer on open Wi-Fi to capture headers and tokens.',
      'Enforcing TLS 1.3 + disabling cleartextTraffic prevents passive wire inspection.',
    ],
  },
  {
    id: 'ctf-2-smishing-root',
    code: 'CTF-02',
    title: 'Deceptive Subdomain Smishing Trap',
    tier: 'Small',
    modeTag: 'Forensics',
    points: 200,
    recommendedMinutes: 5,
    layer: 'auth',
    brief:
      'An SMS phishing alert urges the user to click a verification link. Identify the true registered root domain and combine it with the prefix VANGUARD{...} using underscores instead of dots (e.g., VANGUARD{example_com}).',
    artifacts: [
      {
        label: 'SMS Payload & Headers',
        content:
          'Sender: +1-555-0199\nBody: "Account locked. Verify immediately at:"\nURL: https://secure-bank-auth.login-portal.phish-check.test/verify?redirect=home',
      },
    ],
    hints: [
      'Everything before the last two domain segments ("secure-bank-auth.login-portal") is just a decoy subdomain.',
      'The registered root domain is "phish-check.test" — replace "." and "-" with underscores or check exact spelling: wait, replace only "." with "_" -> phish-check_test? Let us check the exact flag rule: root domain is "phish-check.test", formatted as VANGUARD{phish_check_test}.',
    ],
    flag: 'VANGUARD{phish_check_test}',
    mitreRef: 'MITRE Mobile T1660 · Phishing',
    owaspRef: 'NIST SP 800-124 · Credential Protection',
    debriefSteps: [
      'Attackers prepend trusted brand keywords as subdomains in front of unrelated domains.',
      'Origin-bound FIDO2 Passkeys refuse to authenticate against mismatched root domains.',
    ],
  },
  {
    id: 'ctf-3-keystore-prefs',
    code: 'CTF-03',
    title: 'Cleartext SharedPreferences Secret Audit',
    tier: 'Intermediate',
    modeTag: 'Forensics',
    points: 300,
    recommendedMinutes: 6,
    layer: 'storage',
    brief:
      'During a mobile app storage audit, you discover an XML preferences file backed up because allowBackup="true". Inspect the XML below and extract the secret flag stored outside Hardware Keystore.',
    artifacts: [
      {
        label: '/data/app/com.shopdemo.beta/shared_prefs.xml',
        content:
          '<map>\n  <boolean name="allow_backup_flag" value="true" />\n  <string name="api_env">staging</string>\n  <string name="vault_backup_token">VANGUARD{keystore_beats_xml}</string>\n</map>',
      },
    ],
    hints: [
      'Check the <string name="vault_backup_token"> entry inside the XML map.',
      'Copy the exact VANGUARD{...} token string from the plaintext preference value.',
    ],
    flag: 'VANGUARD{keystore_beats_xml}',
    mitreRef: 'MITRE Mobile T1409 · Stored Application Data',
    owaspRef: 'OWASP MASVS-STORAGE-1',
    debriefSteps: [
      'Plaintext XML/plist preference files expose tokens to unencrypted backups and root/sandbox compromises.',
      'Secrets must be wrapped via hardware-backed Android Keystore or iOS Keychain using AES-256-GCM.',
    ],
  },
  {
    id: 'ctf-4-adb-pinning',
    code: 'CTF-04',
    title: 'Wireless ADB & Certificate Pinning Breach',
    tier: 'Elevated',
    modeTag: 'Red Recon',
    points: 400,
    recommendedMinutes: 7,
    layer: 'bridge',
    brief:
      'A test handset on the 10.0.42.0/24 subnet left wireless debugging active on port 5555 and exposed a diagnostic property containing the challenge flag in hex-encoded ASCII.',
    artifacts: [
      {
        label: 'Simulated netstat & getprop Output (10.0.42.64)',
        content:
          'tcp 0 0 10.0.42.64:5555 0.0.0.0:* LISTEN (adbd)\n[ro.lab.debug_tag]: [56414e47554152447b636c6f73655f706f72745f353535357d]',
      },
    ],
    hints: [
      'The bracketed string is hexadecimal ASCII (56 = "V", 41 = "A", 4e = "N"...).',
      'Look at the port number in the netstat line: the decoded phrase is VANGUARD{close_port_5555}.',
    ],
    flag: 'VANGUARD{close_port_5555}',
    mitreRef: 'MITRE Mobile T1420 · Exploitation of Remote Debug Services',
    owaspRef: 'OWASP MASVS-PLATFORM-1 & RESILIENCE',
    debriefSteps: [
      'Leaving TCP/5555 open on LAN exposes full debug shell privileges to any peer on the network.',
      'Disable wireless/USB debugging after testing and clear trusted host RSA fingerprints.',
    ],
  },
  {
    id: 'ctf-5-zero-trust-breach',
    code: 'CTF-05',
    title: '7-Layer Breach Containment Master Flag',
    tier: 'High',
    modeTag: 'Blue Containment',
    points: 600,
    recommendedMinutes: 9,
    layer: 'hardware',
    brief:
      'Analyze the correlated Blue-Team SOC incident report across firmware, Accessibility persistence, and hardware attestation. Reconstruct the 3-part defense code in the format VANGUARD{patch_lock_attest}.',
    artifacts: [
      {
        label: 'SOC Incident Summary (10.0.42.99)',
        content:
          '[kernel] Patch level 2024-03-05 behind bulletin -> Action 1: "ota"\n[app] Unsigned Accessibility package persisted -> Action 2: "quarantine"\n[hardware] Bootloader unlocked; attestation failed -> Action 3: "attest"\nFlag format: VANGUARD{<Action1>_<Action2>_<Action3>}',
      },
    ],
    hints: [
      'Combine the three quoted containment actions separated by underscores.',
      'Action 1 = ota, Action 2 = quarantine, Action 3 = attest -> VANGUARD{ota_quarantine_attest}.',
    ],
    flag: 'VANGUARD{ota_quarantine_attest}',
    mitreRef: 'MITRE Mobile Defense-in-Depth & NIST SP 800-207',
    owaspRef: 'OWASP MASVS-RESILIENCE & CRYPTO',
    debriefSteps: [
      'Full mobile containment requires patching OS parser CVEs, removing unauthorized Accessibility persistence, and enforcing Verified Boot + Hardware Key Attestation.',
      'Layered defenses ensure no single flaw leads to full device takeover.',
    ],
  },
  {
    id: 'ctf-6-wifi-pmf',
    code: 'CTF-06',
    title: 'Evil-Twin Deauth Flood & 802.11w PMF Containment',
    tier: 'Intermediate',
    modeTag: 'Blue Containment',
    points: 350,
    recommendedMinutes: 6,
    layer: 'network',
    brief:
      'A WIDS sensor captured an Evil-Twin wireless injection attempt targeting a corporate handset. Inspect the frame capture below and determine the 3-word protection phrase formatted as VANGUARD{...}.',
    artifacts: [
      {
        label: 'Simulated WIDS Frame Capture (wlan0mon)',
        content:
          'Frame 104: 802.11 Deauth Src=DE:AD:BE:EF:00:11 (Spoofed BSSID) -> Reason=7\nStatus: Rejected by IEEE 802.11w BIP-CMAC integrity check\nPolicy Tag (Base64): VkFOR1VBUkR7cG1mX2Jsb2Nrc19kZWF1dGh9',
      },
    ],
    hints: [
      'Look at the Policy Tag Base64 string in the third line of the WIDS capture.',
      'Decode "VkFOR1VBUkR7cG1mX2Jsb2Nrc19kZWF1dGh9" to recover VANGUARD{pmf_blocks_deauth}.',
    ],
    flag: 'VANGUARD{pmf_blocks_deauth}',
    mitreRef: 'MITRE Mobile T1638 · Wireless Evil-Twin Containment',
    owaspRef: 'IEEE 802.11w PMF & WPA3-SAE',
    debriefSteps: [
      'IEEE 802.11w Protected Management Frames cryptographically sign deauth/disassoc frames so spoofed kicks are dropped.',
      'Combining WPA3-SAE with WIDS rogue-BSSID quarantine and per-SSID MAC randomization prevents silent Evil-Twin transitions.',
    ],
  },
  {
    id: 'ctf-7-dns-sinkhole',
    code: 'CTF-07',
    title: 'DNS Sinkhole & C2 Egress Firewall Hunt',
    tier: 'Elevated',
    modeTag: 'Forensics',
    points: 450,
    recommendedMinutes: 7,
    layer: 'network',
    brief:
      'Analyze the local DNS sinkhole and DoT egress firewall log from a quarantined device. Extract the final verification token returned when C2 traffic was sinkholed to 0.0.0.0.',
    artifacts: [
      {
        label: 'DNS Sinkhole & Firewall Trace (/var/log/dns-shield.log)',
        content:
          '[RULE:DROP_PORT53] Blocked cleartext UDP/53 query -> forcing DoT TCP/853\n[SINKHOLE] drop-c2.malicious-sim.test -> NXDOMAIN 0.0.0.0\n[AUDIT-HASH] Rule Signature: VANGUARD{sinkhole_dot_firewall}',
      },
    ],
    hints: [
      'Inspect the final [AUDIT-HASH] line at the bottom of the DNS sinkhole log.',
      'Submit the exact flag string VANGUARD{sinkhole_dot_firewall}.',
    ],
    flag: 'VANGUARD{sinkhole_dot_firewall}',
    mitreRef: 'MITRE Mobile T1437 · Application Layer Protocol Defense',
    owaspRef: 'OWASP MASVS-NETWORK-1 & RFC 7858',
    debriefSteps: [
      'Blocking plaintext port 53 egress forces all DNS traffic through authenticated DNS-over-TLS (DoT).',
      'Local DNS sinkholing neutralizes tracker telemetry and malware C2 resolution before a TCP handshake ever begins.',
    ],
  },
];

export const BENCHMARK_LEADERBOARD: CtfLeaderboardEntry[] = [
  {
    id: 'bench-1',
    callsign: 'A. Mercer (Principal Defender)',
    points: 2450,
    solvedCount: 7,
    rankLabel: 'Principal Defender',
  },
  {
    id: 'bench-2',
    callsign: 'K. Sato (Blue Team Lead)',
    points: 1650,
    solvedCount: 5,
    rankLabel: 'Incident Responder',
  },
  {
    id: 'bench-3',
    callsign: 'R. Patel (App Auditor)',
    points: 950,
    solvedCount: 3,
    rankLabel: 'Junior Auditor',
  },
];
