import { AchievementDef, SimulatedPacket, SmishingPreset } from '../types/lab';

export const SIMULATED_PACKETS: SimulatedPacket[] = [
  {
    id: 'pkt-101',
    timestamp: '21:47:02.114',
    src: '10.0.42.18:52410',
    dst: '198.51.100.12:80',
    protocol: 'HTTP',
    summary: 'GET /api/profile HTTP/1.1',
    cleartextPayload:
      'GET /api/profile HTTP/1.1\nHost: legacy-portal.example\nAuthorization: Bearer demo_session_9481\nUser-Agent: MockOS/14 ShopDemo/2.1',
    encryptedPayload:
      '[Encrypted Tunnel Frame — VPN / TLS 1.3]\nCipher: TLS_AES_256_GCM_SHA384\nPayload: 0x8f 3a c9 11 7b e2 04 d8 ... (Unreadable to hotspot observer)',
    protectedBy: ['wifi', 'vpn'],
    riskNote: 'Unencrypted HTTP exposes bearer session headers on open Wi-Fi.',
  },
  {
    id: 'pkt-102',
    timestamp: '21:47:04.392',
    src: '10.0.42.18:58102',
    dst: '10.0.42.1:53',
    protocol: 'DNS',
    summary: 'Standard query A bank-portal.example',
    cleartextPayload:
      'DNS Query (UDP/53): bank-portal.example -> Type A\nVisible to local gateway / rogue DHCP resolver.',
    encryptedPayload:
      '[DNS-over-TLS Frame — TCP/853]\nResolver: dns.quad9.net (Verified Certificate)\nQuery & Response encrypted against gateway tampering.',
    protectedBy: ['dns', 'vpn'],
    riskNote: 'Plaintext DNS reveals browsing destinations and allows rogue gateway redirection.',
  },
  {
    id: 'pkt-103',
    timestamp: '21:47:07.840',
    src: '10.0.42.18:54991',
    dst: '203.0.113.45:443',
    protocol: 'TLS 1.3',
    summary: 'POST /v2/wallet/balance (Proxy Inspection Test)',
    cleartextPayload:
      '[Unpinned TLS — Intercepted via Lab Proxy CA]\nPOST /v2/wallet/balance\nX-Device-Token: tok_dev_7721\n{"account":"demo-checking"}',
    encryptedPayload:
      '[TLS Handshake Aborted by Dual SPKI Pinning]\nReason: Proxy public key hash mismatch against pinned SHA-256.\nZero application bytes transmitted.',
    protectedBy: ['tls'],
    riskNote: 'Without SPKI certificate pinning, trusting a user-installed proxy CA exposes API traffic.',
  },
  {
    id: 'pkt-104',
    timestamp: '21:47:11.005',
    src: '10.0.42.18:51880',
    dst: '198.51.100.88:80',
    protocol: 'HTTP',
    summary: 'POST /telemetry/upload (Background SDK)',
    cleartextPayload:
      'POST /telemetry/upload HTTP/1.1\n{"app":"BrightTorch","lat":37.7749,"lon":-122.4194,"contacts_count":312}',
    encryptedPayload:
      '[Blocked / Encrypted in Transit]\nTransport wrapped by WPA3 + VPN tunnel; background cleartext SDK blocked.',
    protectedBy: ['wifi', 'vpn'],
    riskNote: 'Third-party analytics SDKs transmitting over HTTP leak location and device metadata.',
  },
];

export const SMISHING_PRESETS: SmishingPreset[] = [
  {
    id: 'preset-parcel',
    label: 'Parcel Customs Scam',
    sender: '+1-555-0199',
    message: 'Urgent: Your parcel is held at customs. Confirm address immediately.',
    url: 'https://post-verify-id.example-login.test/track?redirect=collect&autoconfirm=true',
  },
  {
    id: 'preset-bank',
    label: 'Spoofed Bank Alert',
    sender: 'AUTH-ALERT',
    message: 'Unusual card login blocked. Verify your account within 10 minutes.',
    url: 'http://secure-bank.verify-session.test/login?token=demo123',
  },
  {
    id: 'preset-punycode',
    label: 'Homograph / Punycode Link',
    sender: '+1-555-0142',
    message: 'Password reset confirmation required for cloud drive.',
    url: 'https://accounts.xn--gogle-1qa.example.test/auth/reset',
  },
  {
    id: 'preset-legit',
    label: 'Verified Legitimate Domain',
    sender: 'VanguardBank',
    message: 'Monthly statement ready in your official mobile app.',
    url: 'https://portal.vanguardbank.com/statements/2026-12',
  },
];

export const MANIFEST_PERMISSIONS = [
  {
    id: 'CAMERA',
    risk: 'Medium' as const,
    summary: 'Capture photos or video frames; risky if paired with background services.',
  },
  {
    id: 'ACCESS_FINE_LOCATION',
    risk: 'High' as const,
    summary: 'Precise GPS coordinates; enables continuous movement tracking if granted always-on.',
  },
  {
    id: 'READ_CONTACTS',
    risk: 'High' as const,
    summary: 'Full address book read access; prime target for social graph harvesting.',
  },
  {
    id: 'RECORD_AUDIO',
    risk: 'Critical' as const,
    summary: 'Microphone capture access; high privacy impact outside voice/call apps.',
  },
  {
    id: 'BIND_ACCESSIBILITY_SERVICE',
    risk: 'Critical' as const,
    summary: 'Reads window UI text and injects automated taps across other sensitive apps.',
  },
  {
    id: 'REQUEST_INSTALL_PACKAGES',
    risk: 'High' as const,
    summary: 'Allows app to prompt secondary APK sideload installations.',
  },
  {
    id: 'INTERNET',
    risk: 'Low' as const,
    summary: 'Outbound network socket access; standard for connected apps.',
  },
  {
    id: 'USE_BIOMETRIC',
    risk: 'Low' as const,
    summary: 'Hardware-backed biometric prompt verification.',
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-first-lab',
    title: 'First Defense Applied',
    description: 'Complete your first guided cybersecurity lab module.',
    xpBonus: 50,
  },
  {
    id: 'ach-level-1',
    title: 'Foundations Cleared',
    description: 'Pass the Level 1 Public Hotspot Triage capstone challenge.',
    xpBonus: 100,
  },
  {
    id: 'ach-scanner-pro',
    title: 'Surface Auditor',
    description: 'Run a full 4-stage scan and remediate all flaws on a target in Vulnerability Scanner.',
    xpBonus: 100,
  },
  {
    id: 'ach-sandbox-chain',
    title: 'Chain Breaker',
    description: 'Execute a multi-step Attack Chain in Hacker Sandbox and neutralize it with patches.',
    xpBonus: 100,
  },
  {
    id: 'ach-zero-trust',
    title: 'Zero-Trust Graduate',
    description: 'Clear all 4 progressive level capstone challenges.',
    xpBonus: 250,
  },
  {
    id: 'ach-soc-responder',
    title: 'SOC Incident Responder',
    description: 'Isolate a compromised device, quarantine persistence, and verify an attack timeline in Blue-Team SOC.',
    xpBonus: 150,
  },
  {
    id: 'ach-ctf-champion',
    title: 'CTF Arena Challenger',
    description: 'Capture and verify 3 or more flags in the Ethical Hacking CTF Arena.',
    xpBonus: 200,
  },
  {
    id: 'ach-wargame-defender',
    title: 'War Game Sentinel',
    description: 'Neutralize an adaptive Red-Team War Game before exfiltration reaches 100%.',
    xpBonus: 250,
  },
  {
    id: 'ach-threat-architect',
    title: 'STRIDE Security Architect',
    description: 'Design and verify a Zero-Trust hardened architecture in Threat Modeling Studio.',
    xpBonus: 150,
  },
  {
    id: 'ach-scenario-creator',
    title: 'Scenario Lab Author',
    description: 'Create or import a custom virtual handset or CTF mission in Scenario Studio.',
    xpBonus: 150,
  },
];

export interface AttackChainPlaybook {
  id: string;
  name: string;
  tier: 'Small' | 'Intermediate' | 'High';
  description: string;
  steps: {
    label: string;
    requiredVulnerableLayer:
      | 'network'
      | 'app'
      | 'storage'
      | 'auth'
      | 'bridge'
      | 'os'
      | 'hardware';
    command: string;
    successOutput: string;
    blockedOutput: string;
  }[];
}

export const SANDBOX_ATTACK_CHAINS: AttackChainPlaybook[] = [
  {
    id: 'chain-wifi-session',
    name: 'Chain A: Public Hotspot Session Interception',
    tier: 'Small',
    description:
      'Demonstrates how open Wi-Fi, weak lockscreen auth, and app permissions chain together—and how fixing any link stops the chain.',
    steps: [
      {
        label: '1. Wireless Beacon Reconnaissance',
        requiredVulnerableLayer: 'network',
        command: 'chain --step beacon-scan --iface wlan0',
        successOutput: '[chain:step1] Unencrypted radio link / unpinned transport detected.',
        blockedOutput: '[blocked:step1] Transport encrypted (VPN / Strict TLS / Private DNS). Chain halted.',
      },
      {
        label: '2. Lockscreen & Auth Exposure Check',
        requiredVulnerableLayer: 'auth',
        command: 'chain --step auth-preview-audit',
        successOutput: '[chain:step2] Lockscreen 2FA preview or weak PIN policy exposed.',
        blockedOutput: '[blocked:step2] Lockscreen redacted & strong auth enforced. Chain halted.',
      },
      {
        label: '3. Application Permission Surface Probe',
        requiredVulnerableLayer: 'app',
        command: 'chain --step app-perm-probe',
        successOutput: '[chain:step3] Over-privileged app permissions accessible.',
        blockedOutput: '[blocked:step3] Least-privilege app sandbox enforced. Chain halted.',
      },
    ],
  },
  {
    id: 'chain-lan-bridge',
    name: 'Chain B: LAN Debug Bridge & Keystore Extraction',
    tier: 'Intermediate',
    description:
      'Simulates discovering TCP port 5555 on local Wi-Fi, reading plaintext token storage, and checking hardware boot locks.',
    steps: [
      {
        label: '1. Probe Debug Port 5555 on LAN',
        requiredVulnerableLayer: 'bridge',
        command: 'chain --step port-probe --port 5555',
        successOutput: '[chain:step1] Wireless ADB daemon responded on TCP/5555.',
        blockedOutput: '[blocked:step1] Debug bridge closed & host keys revoked. Chain halted.',
      },
      {
        label: '2. Inspect Local Token Storage',
        requiredVulnerableLayer: 'storage',
        command: 'chain --step dump-prefs --check-cleartext',
        successOutput: '[chain:step2] Simulated plaintext token read from shared_prefs.xml.',
        blockedOutput: '[blocked:step2] Hardware Keystore encryption active. Secrets unreadable.',
      },
      {
        label: '3. Check Hardware Bootloader State',
        requiredVulnerableLayer: 'hardware',
        command: 'chain --step verify-bootloader-lock',
        successOutput: '[chain:step3] Unlocked bootloader permits unsigned partition access.',
        blockedOutput: '[blocked:step3] Locked bootloader & Verified Boot GREEN. Chain halted.',
      },
    ],
  },
  {
    id: 'chain-sideload-cve',
    name: 'Chain C: Sideload, Kernel Patch & Attestation Escalation',
    tier: 'High',
    description:
      'Traces how an unpatched OS, unsigned Accessibility sideload, and missing hardware attestation escalate risk.',
    steps: [
      {
        label: '1. Correlate Outdated Security Bulletin',
        requiredVulnerableLayer: 'os',
        command: 'chain --step cve-correlate --kernel',
        successOutput: '[chain:step1] Firmware patch lag matched simulated high-severity advisories.',
        blockedOutput: '[blocked:step1] OS patch level current & memory protections active. Chain halted.',
      },
      {
        label: '2. Test Unsigned Accessibility Hook',
        requiredVulnerableLayer: 'app',
        command: 'chain --step check-accessibility-bind',
        successOutput: '[chain:step2] Unsigned package requested Accessibility window-read privilege.',
        blockedOutput: '[blocked:step2] Sideloading blocked & Accessibility locked. Chain halted.',
      },
      {
        label: '3. Attempt Hardware Attestation Spoof',
        requiredVulnerableLayer: 'hardware',
        command: 'chain --step check-key-attestation',
        successOutput: '[chain:step3] Device lacks valid silicon key attestation.',
        blockedOutput: '[blocked:step3] Silicon hardware attestation verified. Chain halted.',
      },
    ],
  },
];

export interface CodeAuditArtifact {
  id: string;
  filename: string;
  platform: 'Android Manifest' | 'Android Kotlin' | 'Network Config' | 'iOS Swift';
  masvsRef: string;
  title: string;
  beginnerExplain: string;
  hackerPerspective: string;
  vulnerableCode: string[];
  patchedCode: string[];
  findings: {
    line: number;
    severity: 'Critical' | 'High' | 'Medium';
    rule: string;
    detail: string;
    fix: string;
  }[];
}

export const CODE_AUDIT_ARTIFACTS: CodeAuditArtifact[] = [
  {
    id: 'code-manifest',
    filename: 'AndroidManifest.xml',
    platform: 'Android Manifest',
    masvsRef: 'MASVS-PLATFORM-1 & STORAGE-1',
    title: 'Exported Deep-Link Activity & Cleartext Backup Flags',
    beginnerExplain:
      'Think of AndroidManifest.xml as the phone app’s front desk directory. Leaving doors marked exported="true" or allowBackup="true" lets other apps or USB tools walk straight into private screens and token files.',
    hackerPerspective:
      'Ethical hackers decompile the APK (apktool) and grep AndroidManifest.xml first to spot exported activities, custom URI hijacks, and debuggable/backup flags before touching any runtime debugger.',
    vulnerableCode: [
      '<application',
      '    android:allowBackup="true"',
      '    android:debuggable="true"',
      '    android:usesCleartextTraffic="true">',
      '    <activity android:name=".WalletTransferActivity"',
      '        android:exported="true">',
      '        <intent-filter>',
      '            <data android:scheme="vanguardpay" android:host="send" />',
      '        </intent-filter>',
      '    </activity>',
      '</application>',
    ],
    patchedCode: [
      '<application',
      '    android:allowBackup="false"',
      '    android:debuggable="false"',
      '    android:usesCleartextTraffic="false"',
      '    android:networkSecurityConfig="@xml/network_security_config">',
      '    <activity android:name=".WalletTransferActivity"',
      '        android:exported="true">',
      '        <intent-filter android:autoVerify="true">',
      '            <data android:scheme="https" android:host="pay.vanguard.example" />',
      '        </intent-filter>',
      '    </activity>',
      '</application>',
    ],
    findings: [
      {
        line: 2,
        severity: 'High',
        rule: 'android:allowBackup="true"',
        detail: 'Allows local backups to extract shared preferences and cached session artifacts.',
        fix: 'Set android:allowBackup="false" and keep tokens inside Hardware Keystore.',
      },
      {
        line: 3,
        severity: 'Critical',
        rule: 'android:debuggable="true"',
        detail: 'Permits attaching JDWP/ADB debuggers directly to production memory.',
        fix: 'Remove debuggable="true" from release builds.',
      },
      {
        line: 4,
        severity: 'High',
        rule: 'android:usesCleartextTraffic="true"',
        detail: 'Permits downgrade or plain HTTP calls over hostile Wi-Fi.',
        fix: 'Set usesCleartextTraffic="false" and bind a strict network_security_config.',
      },
      {
        line: 8,
        severity: 'Medium',
        rule: 'Unverified custom scheme "vanguardpay://"',
        detail: 'Any malicious app can register the same custom scheme and intercept links.',
        fix: 'Use verified HTTPS App Links with android:autoVerify="true".',
      },
    ],
  },
  {
    id: 'code-kotlin',
    filename: 'AuthRepository.kt',
    platform: 'Android Kotlin',
    masvsRef: 'MASVS-STORAGE-1 & CODE-4',
    title: 'Hardcoded Signing Secret & Insecure WebView JS Bridge',
    beginnerExplain:
      'Secrets typed inside app source code ship onto every user’s device. Anyone who unpacks the app can read those strings, and enabling JavaScript bridges on untrusted URLs lets web pages call native app code.',
    hackerPerspective:
      'Static scanners inspect compiled DEX strings and WebView sinks for hardcoded HMAC keys, API tokens, and addJavascriptInterface exposure.',
    vulnerableCode: [
      'object AuthConfig {',
      '    const val JWT_FALLBACK_KEY = "vg_prod_static_secret_2026_test"',
      '}',
      'fun setupPortal(webView: WebView, targetUrl: String) {',
      '    webView.settings.javaScriptEnabled = true',
      '    webView.addJavascriptInterface(NativeWalletBridge(), "Wallet")',
      '    webView.loadUrl(targetUrl)',
      '}',
    ],
    patchedCode: [
      'object AuthConfig {',
      '    // Verified asymmetrically on backend via server-issued JWKS',
      '    const val JWKS_ISSUER = "https://auth.vanguard.example"',
      '}',
      'fun setupPortal(webView: WebView, targetUrl: Uri) {',
      '    require(targetUrl.scheme == "https" && targetUrl.host == "portal.vanguard.example")',
      '    webView.settings.javaScriptEnabled = true',
      '    webView.settings.allowFileAccess = false',
      '    webView.loadUrl(targetUrl.toString())',
      '}',
    ],
    findings: [
      {
        line: 2,
        severity: 'Critical',
        rule: 'Hardcoded symmetric secret in client binary',
        detail: 'Static secret string can be extracted from classes.dex to forge tokens offline.',
        fix: 'Never embed signing secrets in mobile binaries; verify asymmetric signatures on the server.',
      },
      {
        line: 6,
        severity: 'High',
        rule: 'Unvalidated WebView addJavascriptInterface + loadUrl',
        detail: 'Arbitrary or redirected URLs can invoke NativeWalletBridge methods.',
        fix: 'Enforce strict HTTPS host allowlisting, disable file access, and remove unauthenticated bridges.',
      },
    ],
  },
  {
    id: 'code-netxml',
    filename: 'network_security_config.xml',
    platform: 'Network Config',
    masvsRef: 'MASVS-NETWORK-2',
    title: 'User CA Trust & Missing SPKI Certificate Pinning',
    beginnerExplain:
      'If a phone app trusts user-installed certificates in production, an attacker or rogue proxy on Wi-Fi can decrypt HTTPS banking traffic cleanly.',
    hackerPerspective:
      'Ethical testers check network_security_config.xml to confirm whether `<certificates src="user" />` leaked into release builds and whether SHA-256 public key pins guard auth hosts.',
    vulnerableCode: [
      '<network-security-config>',
      '    <base-config cleartextTrafficPermitted="true">',
      '        <trust-anchors>',
      '            <certificates src="system" />',
      '            <certificates src="user" />',
      '        </trust-anchors>',
      '    </base-config>',
      '</network-security-config>',
    ],
    patchedCode: [
      '<network-security-config>',
      '    <base-config cleartextTrafficPermitted="false" />',
      '    <domain-config cleartextTrafficPermitted="false">',
      '        <domain includeSubdomains="true">api.vanguard.example</domain>',
      '        <pin-set expiration="2027-06-01">',
      '            <pin digest="SHA-256">47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=</pin>',
      '            <pin digest="SHA-256">YLh1dUR9y6Kja30RrAn7JKnbQG/uEtLMkBgFF2Fuihg=</pin>',
      '        </pin-set>',
      '    </domain-config>',
      '</network-security-config>',
    ],
    findings: [
      {
        line: 2,
        severity: 'High',
        rule: 'cleartextTrafficPermitted="true"',
        detail: 'Fallback HTTP connections are allowed without TLS encryption.',
        fix: 'Disable cleartext globally via cleartextTrafficPermitted="false".',
      },
      {
        line: 5,
        severity: 'Critical',
        rule: 'Production trust of <certificates src="user" />',
        detail: 'Allows any user-installed MitM proxy CA to inspect encrypted API traffic.',
        fix: 'Restrict release anchors to system CAs plus dual backup SHA-256 SPKI pins.',
      },
    ],
  },
  {
    id: 'code-swift',
    filename: 'KeychainStore.swift',
    platform: 'iOS Swift',
    masvsRef: 'MASVS-STORAGE-1 & AUTH-2',
    title: 'Permissive Keychain Accessibility & Missing Biometry Flag',
    beginnerExplain:
      'On iOS, storing a token with "AccessibleAlways" lets it remain readable even when the screen is locked or migrated into unencrypted backups.',
    hackerPerspective:
      'During iOS binary/device reviews, testers inspect SecItemAdd attributes for weak kSecAttrAccessibleAlways policies and absent SecAccessControl biometric gating.',
    vulnerableCode: [
      'let query: [String: Any] = [',
      '    kSecClass as String: kSecClassGenericPassword,',
      '    kSecAttrAccount as String: "refresh_token",',
      '    kSecValueData as String: tokenData,',
      '    kSecAttrAccessible as String: kSecAttrAccessibleAlways',
      ']',
      'SecItemAdd(query as CFDictionary, nil)',
    ],
    patchedCode: [
      'let access = SecAccessControlCreateWithFlags(',
      '    nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly,',
      '    .biometryCurrentSet, nil',
      ')',
      'let query: [String: Any] = [',
      '    kSecClass as String: kSecClassGenericPassword,',
      '    kSecAttrAccount as String: "refresh_token",',
      '    kSecValueData as String: tokenData,',
      '    kSecAttrAccessControl as String: access as Any',
      ']',
      'SecItemAdd(query as CFDictionary, nil)',
    ],
    findings: [
      {
        line: 5,
        severity: 'Critical',
        rule: 'kSecAttrAccessibleAlways',
        detail: 'Keychain secret stays unlocked when device is locked and can migrate across device backups.',
        fix: 'Use kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly paired with .biometryCurrentSet.',
      },
    ],
  },
];

export interface JwtPreset {
  id: string;
  label: string;
  riskTag: 'Vulnerable' | 'Bypassable' | 'Hardened';
  description: string;
  headerJson: string;
  payloadJson: string;
  signatureLabel: string;
}

export const JWT_PRESETS: JwtPreset[] = [
  {
    id: 'jwt-weak-hs256',
    label: 'Weak HS256 Secret Token',
    riskTag: 'Vulnerable',
    description:
      'Signed with a predictable dictionary secret ("dev-secret-123") and long 30-day TTL.',
    headerJson: JSON.stringify({ alg: 'HS256', typ: 'JWT' }, null, 2),
    payloadJson: JSON.stringify(
      {
        sub: 'usr_demo_409',
        role: 'standard_user',
        device_attest: false,
        iat: 1797200000,
        exp: 1799792000,
        signing_hint: 'dev-secret-123',
      },
      null,
      2
    ),
    signatureLabel: 'hs256_weak_dev_secret_sig',
  },
  {
    id: 'jwt-alg-none',
    label: 'alg:none Bypass Attempt',
    riskTag: 'Bypassable',
    description:
      'Attacker strips the cryptographic signature and sets header "alg": "none" with role="admin".',
    headerJson: JSON.stringify({ alg: 'none', typ: 'JWT' }, null, 2),
    payloadJson: JSON.stringify(
      {
        sub: 'usr_demo_409',
        role: 'admin',
        scope: 'wallet:transfer:all',
        iat: 1797200000,
      },
      null,
      2
    ),
    signatureLabel: '',
  },
  {
    id: 'jwt-hardened-es256',
    label: 'Hardened ES256 Short-TTL Token',
    riskTag: 'Hardened',
    description:
      'Asymmetric ECDSA P-256 signature verified via backend JWKS, 5-minute TTL, and hardware device proof.',
    headerJson: JSON.stringify({ alg: 'ES256', typ: 'JWT', kid: 'vg-key-2026-12' }, null, 2),
    payloadJson: JSON.stringify(
      {
        iss: 'https://auth.vanguard.example',
        aud: 'vanguard-mobile-api',
        sub: 'usr_demo_409',
        role: 'standard_user',
        device_attest: true,
        iat: 1797300000,
        exp: 1797300300,
      },
      null,
      2
    ),
    signatureLabel: 'ecdsa_p256_verified_hardware_sig_88f2a1',
  },
];

