import { ScannerStageBlueprint, ScannerTargetDevice } from '../types/lab';

export const SCANNER_STAGES: ScannerStageBlueprint[] = [
  {
    id: 'fingerprint',
    stepNumber: 1,
    title: 'OS & Hardware Fingerprinting',
    probeCommand: 'vscan --stage fingerprint --check-enclave --check-patch',
    purpose:
      'Establish device identity, OS build date, bootloader lock status, and hardware security module availability.',
    whatAnalyzerChecks: [
      'Compares installed security bulletin date against known CVE cutoff timelines',
      'Checks whether Verified Boot / dm-verity and Secure Enclave throttling are active',
      'Audits lockscreen notification redaction and passcode complexity policies',
    ],
  },
  {
    id: 'network',
    stepNumber: 2,
    title: 'Network & Transport Probing',
    probeCommand: 'vscan --stage network --ports 5555,5037,8080 --tls-audit',
    purpose:
      'Analyze wireless encryption, DNS privacy, TLS certificate validation, and exposed local daemon listeners.',
    whatAnalyzerChecks: [
      'Tests if Wi-Fi association uses open/unencrypted frames or WPA3/VPN protection',
      'Checks whether Private DNS (DNS-over-TLS) and strict certificate pinning are active',
      'Probes local interfaces for exposed developer debug bridges (TCP 5555)',
    ],
  },
  {
    id: 'applications',
    stepNumber: 3,
    title: 'App Manifest & Storage Inspection',
    probeCommand: 'vscan --stage apps --inspect-manifests --check-keystore',
    purpose:
      'Examine installed packages for excessive permissions, unverified URL schemes, unsigned binaries, and plaintext secrets.',
    whatAnalyzerChecks: [
      'Audits declared permissions against core app purpose (Least Privilege check)',
      'Inspects simulated preference files for unencrypted refresh tokens or backup leaks',
      'Flags self-signed sideloaded installers requesting Accessibility Service hooks',
    ],
  },
  {
    id: 'correlation',
    stepNumber: 4,
    title: 'Risk Correlation & Remediation Plan',
    probeCommand: 'vscan --stage correlate --map owasp-masvs,nist-800-124',
    purpose:
      'Prioritize discovered exposures by exploitability and impact, mapping each flaw to an actionable defensive fix.',
    whatAnalyzerChecks: [
      'Groups exposures by attack chain (e.g. Open Wi-Fi + Cleartext HTTP + Unpinned TLS)',
      'Maps every finding to OWASP MASVS v2.1 or NIST SP 800-124 Rev. 2 controls',
      'Generates step-by-step remediation instructions verifiable via re-scan',
    ],
  },
];

export const SCANNER_TARGETS: ScannerTargetDevice[] = [
  {
    id: 'scan-consumer',
    name: 'NovaPhone S12 (Consumer Mock)',
    environmentTag: 'Small / Beginner Baseline',
    osLabel: 'MockOS 14 · Locked Bootloader',
    patchDate: '2026-09-05',
    ipAddress: '10.0.42.18',
    wifiNetwork: 'Cafe_Free_Guest (OPEN)',
    summary:
      'Everyday consumer phone configuration with common convenience defaults that expose network sessions, notifications, and app permissions.',
    findings: [
      {
        id: 'f-wifi-open',
        stage: 'network',
        layer: 'network',
        severity: 'High',
        title: 'Unencrypted Open Wi-Fi Association & Cleartext Fallback',
        standardRef: 'OWASP M5 · Insecure Communication',
        detectedArtifact: 'wlan0 associated to "Cafe_Free_Guest" (OPEN) · cleartextTrafficPermitted=true',
        howAnalyzed:
          'The scanner inspects wireless link security flags and tests whether the OS network policy allows non-HTTPS HTTP connections.',
        whyItMatters:
          'On an open Wi-Fi hotspot without link encryption, any passive observer on the same radio channel can read plaintext HTTP headers and session tokens.',
        remediationStep:
          'Disable auto-join on open hotspots, enforce HTTPS-only transport, and enable a trusted encrypted VPN tunnel.',
        remediated: false,
      },
      {
        id: 'f-lock-preview',
        stage: 'fingerprint',
        layer: 'auth',
        severity: 'Medium',
        title: 'Lockscreen Displays Sensitive Notification Content',
        standardRef: 'OWASP M1 · Credential Exposure',
        detectedArtifact: 'lockscreen_allow_private_notifications = 1 (SMS 2FA codes visible)',
        howAnalyzed:
          'The fingerprint stage reads simulated OS lockscreen policy flags to see if message bodies appear before biometric or PIN unlock.',
        whyItMatters:
          'Anyone near a locked handset can read one-time verification codes straight off the lockscreen without knowing the passcode.',
        remediationStep:
          'Set lockscreen notifications to "Hide sensitive content when locked" and switch SMS 2FA to an authenticator app.',
        remediated: false,
      },
      {
        id: 'f-perm-torch',
        stage: 'applications',
        layer: 'app',
        severity: 'Medium',
        title: 'Over-Privileged Utility App (Contacts, Mic & GPS)',
        standardRef: 'OWASP M6 · Inadequate Privacy Controls',
        detectedArtifact: 'com.utility.brighttorch holds READ_CONTACTS, RECORD_AUDIO, ACCESS_FINE_LOCATION',
        howAnalyzed:
          'The app analyzer compares requested manifest permissions against the minimal hardware capability required for a flashlight utility.',
        whyItMatters:
          'Unnecessary background permissions expand data-harvesting exposure if third-party ad or analytics SDKs inside the app are compromised.',
        remediationStep:
          'Revoke contacts, microphone, and background location permissions and enable OS permission auto-reset.',
        remediated: false,
      },
    ],
  },
  {
    id: 'scan-developer',
    name: 'Pixel-Mock 7 (Developer Build)',
    environmentTag: 'Intermediate / Elevated Audit',
    osLabel: 'MockOS 13 Dev · Debuggable Image',
    patchDate: '2025-11-05',
    ipAddress: '10.0.42.64',
    wifiNetwork: 'Studio_Lab_5G (WPA2)',
    summary:
      'Engineering test device left with wireless ADB listening, unencrypted token preferences, and unpinned proxy trust.',
    findings: [
      {
        id: 'f-adb-5555',
        stage: 'network',
        layer: 'bridge',
        severity: 'Critical',
        title: 'Wireless Debug Bridge Exposed on Local Network (Port 5555)',
        standardRef: 'OWASP M8 · Exposed Debug Services',
        detectedArtifact: 'TCP 10.0.42.64:5555 OPEN · ADB daemon listening without host lock',
        howAnalyzed:
          'The network stage probes common mobile debug ports (5555, 5037) on the virtual LAN interface and verifies authorization requirements.',
        whyItMatters:
          'An exposed network debug bridge allows devices on the same Wi-Fi network to query package state, read logs, or push commands.',
        remediationStep:
          'Turn off Wireless & USB Debugging immediately and clear all stored authorized host RSA keys.',
        remediated: false,
      },
      {
        id: 'f-cleartext-prefs',
        stage: 'applications',
        layer: 'storage',
        severity: 'High',
        title: 'Plaintext Refresh Token Stored in Local Preferences',
        standardRef: 'OWASP M9 · Insecure Data Storage',
        detectedArtifact: '/data/app/shopdemo/shared_prefs.xml -> auth_refresh_token in plaintext',
        howAnalyzed:
          'The application inspector scans simulated app sandbox storage descriptors and backup manifest flags (allowBackup=true).',
        whyItMatters:
          'Plaintext secrets in XML or plist files can be extracted via backups or sandbox breaches, unlike hardware-isolated keys.',
        remediationStep:
          'Migrate credentials into Android Keystore / iOS Keychain encrypted storage and disable unencrypted backups.',
        remediated: false,
      },
      {
        id: 'f-no-pinning',
        stage: 'network',
        layer: 'network',
        severity: 'Medium',
        title: 'User-Installed CA Certificates Trusted Without Pinning',
        standardRef: 'OWASP M5 · Transport Protection',
        detectedArtifact: 'network_security_config trusts <certificates src="user"/>; SPKI pins = 0',
        howAnalyzed:
          'The TLS auditor checks trust-anchor configuration to determine whether a rogue or user proxy certificate can inspect API calls.',
        whyItMatters:
          'Trusting user CAs in production builds simplifies proxy interception of sensitive API headers and payloads.',
        remediationStep:
          'Restrict production trust anchors to system CAs only and configure primary + backup SPKI public-key pins.',
        remediated: false,
      },
      {
        id: 'f-deeplink',
        stage: 'applications',
        layer: 'app',
        severity: 'Medium',
        title: 'Unverified Custom URI Deep Link Scheme',
        standardRef: 'OWASP M8 · IPC Misconfiguration',
        detectedArtifact: 'walletdemo://transfer accepts external query params without assetlinks',
        howAnalyzed:
          'The analyzer enumerates exported URI handlers and checks for cryptographic HTTPS App Link verification.',
        whyItMatters:
          'Other installed apps or web links can hijack unverified custom schemes or inject unexpected route parameters.',
        remediationStep:
          'Replace raw custom schemes with verified HTTPS App Links / Universal Links and require user confirmation.',
        remediated: false,
      },
    ],
  },
  {
    id: 'scan-enterprise',
    name: 'ApexOS Enterprise (Legacy Patch)',
    environmentTag: 'High / Advanced Threat Surface',
    osLabel: 'ApexOS 12 · Patch Lag 33 Months',
    patchDate: '2024-03-05',
    ipAddress: '10.0.42.99',
    wifiNetwork: 'Airport_WiFi (Rogue Twin Signal)',
    summary:
      'Outdated fleet device combining unpatched OS CVE exposure, an unsigned sideloaded package requesting Accessibility control, and spoofed Wi-Fi.',
    findings: [
      {
        id: 'f-cve-patch',
        stage: 'correlation',
        layer: 'os',
        severity: 'Critical',
        title: 'Unpatched Firmware Exposes Simulated Media & Driver CVEs',
        standardRef: 'NIST SP 800-124 · Patch Lifecycle',
        detectedArtifact: 'Security Patch 2024-03-05 · Matches CVE-SIM-1042 (MediaCodec), CVE-SIM-1109',
        howAnalyzed:
          'Stage 1 extracts the firmware bulletin date and Stage 4 correlates it against documented subsystem security advisories.',
        whyItMatters:
          'Publicly documented parser and kernel vulnerabilities remain exploitable via crafted media or network packets until patched.',
        remediationStep:
          'Apply the signed 2026-12 OTA security update and verify hardware memory protections (ASLR/MTE) are active.',
        remediated: false,
      },
      {
        id: 'f-unsigned-sideload',
        stage: 'applications',
        layer: 'app',
        severity: 'Critical',
        title: 'Unsigned Sideloaded Package Requesting Accessibility Binding',
        standardRef: 'OWASP M7 · Insufficient Binary Protections',
        detectedArtifact: 'com.unknown.updatehelper · Self-signed cert · BIND_ACCESSIBILITY_SERVICE',
        howAnalyzed:
          'The application scanner verifies package signing chains against trusted store keys and flags high-risk Accessibility bindings.',
        whyItMatters:
          'Abused Accessibility privileges can read screen text across banking or messaging apps and perform unauthorized UI actions.',
        remediationStep:
          'Remove the unsigned package, disable "Install unknown apps", and restrict Accessibility grants.',
        remediated: false,
      },
      {
        id: 'f-rogue-twin',
        stage: 'network',
        layer: 'network',
        severity: 'High',
        title: 'Plaintext DNS Vulnerable to Evil Twin Captive Portal',
        standardRef: 'MITRE ATT&CK Mobile · Network Interception',
        detectedArtifact: 'Private DNS = OFF · Twin BSSID DE:AD:BE:EF:11:22 detected on same SSID',
        howAnalyzed:
          'The network stage checks DNS-over-TLS enforcement and compares wireless BSSID beacons for duplicate SSIDs.',
        whyItMatters:
          'Without encrypted DNS and strict TLS validation, a stronger spoofed router can redirect domain lookups to phishing pages.',
        remediationStep:
          'Enable OS Private DNS (DNS-over-TLS), forget untrusted public SSIDs, and verify VPN protection.',
        remediated: false,
      },
    ],
  },
];
