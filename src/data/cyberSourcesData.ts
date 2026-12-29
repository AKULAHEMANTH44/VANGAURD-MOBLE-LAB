export interface MitreTechnique {
  id: string;
  name: string;
  tactic: string;
  platform: 'Android' | 'iOS' | 'Both';
  description: string;
  adversaryUse: string;
  defensiveMitigation: string;
  detectionRule: string;
}

export interface OwaspMobileRisk {
  code: string;
  title: string;
  masvsDomain: string;
  summary: string;
  vulnerableCodeExample: string;
  secureCodeExample: string;
  remediationGuide: string;
}

export interface WirelessBreakdownCheat {
  id: string;
  title: string;
  category: '802.11 Deauth' | 'Jamming & RF' | 'Rogue AP' | 'WPA3 Hardening';
  attackMechanic: string;
  reasonCodeOrVector: string;
  impactOnStation: string;
  preventionControl: string;
  terminalCommand: string;
}

export interface FridaScriptPreset {
  id: string;
  title: string;
  targetFramework: string;
  description: string;
  codeSnippet: string;
  verificationTip: string;
}

export interface CyberToolItem {
  name: string;
  category: 'Network & Wireless' | 'Proxy & API' | 'Dynamic & Memory' | 'Reverse Engineering' | 'Forensics & Crypto';
  license: string;
  description: string;
  keyFeatures: string[];
  exampleCommand: string;
  documentationUrl: string;
}

export const MITRE_MOBILE_TECHNIQUES: MitreTechnique[] = [
  {
    id: 'T1400',
    name: 'Wireless Deauthentication & RF Breakdown',
    tactic: 'Denial of Service & Interception',
    platform: 'Both',
    description:
      'Adversaries forge 802.11 management frames (Deauth/Disassociate) to forcibly disconnect mobile devices from legitimate BSSIDs, prompting connection to rogue Evil-Twin access points.',
    adversaryUse:
      'Using aireplay-ng --deauth or continuous beacon desynchronization to drop corporate Wi-Fi connections.',
    defensiveMitigation:
      'Enforce IEEE 802.11w Protected Management Frames (PMF) and WPA3-SAE, preventing station deauth spoofing.',
    detectionRule:
      'WIDS alert triggered when deauth frame rate exceeds 15 frames/sec from unauthenticated radio BSSID.',
  },
  {
    id: 'T1406',
    name: 'Obfuscated / Encrypted File Payloads',
    tactic: 'Defense Evasion',
    platform: 'Android',
    description:
      'Adversaries compress, encrypt, or pack malicious dex code inside assets/ or res/ folders to bypass static antivirus and store scanners.',
    adversaryUse:
      'Hiding secondary payload in raw resource file and dynamically decrypting with AES-CBC at runtime.',
    defensiveMitigation:
      'Use DexClassLoader auditing, verify package signing certificates, and block untrusted dynamic code loading.',
    detectionRule:
      'Process execution monitor flags DexClassLoader or InMemoryDexClassLoader loading payloads from app sandbox storage.',
  },
  {
    id: 'T1407',
    name: 'Download New Code at Runtime',
    tactic: 'Defense Evasion & Execution',
    platform: 'Both',
    description:
      'Applications masquerade as clean utilities on app stores, then download native libraries (.so) or bytecode patches post-installation.',
    adversaryUse:
      'Contacting C2 server over HTTPS to fetch encrypted module drop-c2.dex and loading it via reflection.',
    defensiveMitigation:
      'Google Play Protect Play Feature Delivery checks, code signing enforcement, and restrictive SELinux execution policies.',
    detectionRule:
      'App initiates external network download of executable MIME type and writes to app private filesDir.',
  },
  {
    id: 'T1417',
    name: 'Accessibility Service Misuse (Screen & Input Capture)',
    tactic: 'Credential Access & Collection',
    platform: 'Android',
    description:
      'Malware tricks users into granting Accessibility permissions (BIND_ACCESSIBILITY_SERVICE) to harvest credentials, read screen text, and simulate taps.',
    adversaryUse:
      'Reading text in banking apps and automatically dismissing 2FA SMS verification dialogs.',
    defensiveMitigation:
      'Restrict accessibility binding for non-assistive apps; declare android:filterTouchesWhenObscured="true".',
    detectionRule:
      'Manifest contains BIND_ACCESSIBILITY_SERVICE with flagDefault or flagRequestEnhancedWebAccessibility.',
  },
  {
    id: 'T1430',
    name: 'Location Tracking via Wi-Fi Probe Requests',
    tactic: 'Discovery & Tracking',
    platform: 'Both',
    description:
      'Passive listening devices record 802.11 probe requests containing Preferred Network Lists (PNL) and hardware MAC addresses.',
    adversaryUse:
      'Triangulating device movements across physical retail or campus locations based on persistent MAC broadcasting.',
    defensiveMitigation:
      'Enable MAC Address Randomization per SSID, disable Wi-Fi auto-join for unencrypted open networks.',
    detectionRule:
      'Sensor identifies mobile station emitting probe requests with globally unique OUI rather than locally administered MAC.',
  },
  {
    id: 'T1456',
    name: 'Drive-By Compromise via In-App WebViews',
    tactic: 'Initial Access',
    platform: 'Both',
    description:
      'Malicious ads or links loaded inside unhardened WebViews leverage JavaScript bridges (addJavascriptInterface) to escape browser sandboxes.',
    adversaryUse:
      'Injecting JS that executes exposed Android Java reflection objects to read local private databases.',
    defensiveMitigation:
      'Disable JavaScript if not required, restrict addJavascriptInterface with @JavascriptInterface annotations, and isolate origins.',
    detectionRule:
      'WebView loads external unencrypted HTTP domain while maintaining active JS interface bridge bindings.',
  },
  {
    id: 'T1613',
    name: 'Dynamic Instrumentation & Method Hooking (Frida / Xposed)',
    tactic: 'Execution & Defense Evasion',
    platform: 'Both',
    description:
      'Attackers inject shared libraries (frida-gadget.so or frida-server) into app memory to hook functions, alter return values, and bypass PIN checks.',
    adversaryUse:
      'Overriding okhttp3.CertificatePinner.check() to disable SSL pinning and inspect plaintext banking requests.',
    defensiveMitigation:
      'Deploy Runtime Application Self-Protection (RASP), anti-debug ptrace checks, and memory map (/proc/self/maps) verification.',
    detectionRule:
      'App scans active thread memory maps for "frida-agent.so" or open listening ports on 127.0.0.1:27042.',
  },
];

export const OWASP_MOBILE_RISKS: OwaspMobileRisk[] = [
  {
    code: 'M1:2024',
    title: 'Improper Credential Usage',
    masvsDomain: 'MASVS-AUTH',
    summary:
      'Hardcoding API keys, private tokens, or administrative credentials in APK client code, strings.xml, or Git history.',
    vulnerableCodeExample: `// ❌ VULNERABLE: Hardcoded credential in client source
const String AWS_KEY = "AKIA_VG_LAB_DEMO_SECRET_KEY";
const String DB_SECRET = "mongodb+srv://admin:pass2026@cluster0...";`,
    secureCodeExample: `// ✅ SECURE: Dynamic OAuth 2.0 PKCE with Backend Proxy
val authClient = OAuthPKCEClient.builder()
    .setKeyStoreAlias("corp_client_attested_key")
    .setServerProxyUrl("https://api.vanguardlab.internal/v1/token")
    .build()`,
    remediationGuide:
      'Never bundle secrets in client binaries. Use ephemeral tokens obtained via OAuth 2.0 with PKCE and hardware-backed keystore binding.',
  },
  {
    code: 'M2:2024',
    title: 'Inadequate Supply Chain Security',
    masvsDomain: 'MASVS-CODE',
    summary:
      'Integrating third-party SDKs, analytics libraries, or ad networks without vulnerability scanning, SBOM tracking, or code auditing.',
    vulnerableCodeExample: `// ❌ VULNERABLE: Unpinned dynamic dependency
implementation 'com.unverified.adtracker:core:+' // Wildcard version`,
    secureCodeExample: `// ✅ SECURE: Dependency verification with SHA-256 checksums
implementation('com.vanguard.sdk:core:2.4.1') {
    // Verified by Gradle dependency verification metadata
}`,
    remediationGuide:
      'Generate Software Bill of Materials (SBOM), lock dependencies with cryptographic checksums, and audit third-party permissions.',
  },
  {
    code: 'M3:2024',
    title: 'Insecure Authentication / Authorization',
    masvsDomain: 'MASVS-AUTH',
    summary:
      'Relying on client-side authentication checks or failing to bind biometric authentication to hardware cryptographic keys.',
    vulnerableCodeExample: `// ❌ VULNERABLE: Pure UI biometric callback without cryptographic proof
biometricPrompt.authenticate(promptInfo, executor, object : BiometricPrompt.AuthenticationCallback() {
    override fun onAuthenticationSucceeded(result: AuthenticationResult) {
        showAdminDashboard(); // Easily bypassed via Frida hook!
    }
})`,
    secureCodeExample: `// ✅ SECURE: Biometric tied to Hardware Keystore Signature
val cipher = KeyStoreHelper.getCryptoObjectForBiometrics("hsm_key_alias")
biometricPrompt.authenticate(promptInfo, CryptoObject(cipher))
// Server validates cryptographic signature generated inside StrongBox`,
    remediationGuide:
      'Always require the biometric authentication to unlock a hardware-backed cryptographic key in Secure Enclave or StrongBox.',
  },
  {
    code: 'M4:2024',
    title: 'Insufficient Input / Output Validation',
    masvsDomain: 'MASVS-INPUT',
    summary:
      'Allowing unsanitized input from deep links, IPC intents, or QR codes to reach internal WebViews or SQL queries.',
    vulnerableCodeExample: `// ❌ VULNERABLE: Raw SQL formatting with intent parameter
val username = intent.getStringExtra("user")
db.rawQuery("SELECT * FROM users WHERE username = '" + username + "'", null)`,
    secureCodeExample: `// ✅ SECURE: Parameterized SQLite query with input validation
val username = sanitizeInput(intent.getStringExtra("user"))
db.rawQuery("SELECT * FROM users WHERE username = ?", arrayOf(username))`,
    remediationGuide:
      'Treat all external intents, deep links, and clipboard data as untrusted. Use parameterized database queries and validate URI schemes.',
  },
  {
    code: 'M5:2024',
    title: 'Insecure Communication',
    masvsDomain: 'MASVS-NETWORK',
    summary:
      'Transmitting sensitive credentials over HTTP, accepting all SSL certificates, or disabling TLS host verification.',
    vulnerableCodeExample: `// ❌ VULNERABLE: TrustAllManager accepting forged certificates
class TrustAllManager : X509TrustManager {
    override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {} // No validation!
}`,
    secureCodeExample: `// ✅ SECURE: Network Security Config with Certificate Pinning
val certificatePinner = CertificatePinner.Builder()
    .add("api.vanguardlab.internal", "sha256/k20YWls446f+mDq1XWb1e8y7z8...")
    .build()`,
    remediationGuide:
      'Enforce TLS 1.3 with Certificate Pinning (SPKI pins) and disable cleartext traffic in network_security_config.xml.',
  },
  {
    code: 'M9:2024',
    title: 'Insecure Data Storage',
    masvsDomain: 'MASVS-STORAGE',
    summary:
      'Storing passwords, tokens, or PII in cleartext SharedPreferences, unencrypted SQLite files, or SD card external storage.',
    vulnerableCodeExample: `// ❌ VULNERABLE: Cleartext token in SharedPreferences
val prefs = getSharedPreferences("app_prefs", Context.MODE_PRIVATE)
prefs.edit().putString("auth_token", "jwt_token_9841_secret").apply()`,
    secureCodeExample: `// ✅ SECURE: Android EncryptedSharedPreferences backed by Keymaster
val masterKey = MasterKey.Builder(context)
    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
    .build()
val encryptedPrefs = EncryptedSharedPreferences.create(
    context, "secret_prefs", masterKey,
    PrefKeyEncryptionScheme.AES256_SIV,
    PrefValueEncryptionScheme.AES256_GCM
)`,
    remediationGuide:
      'Store sensitive tokens inside Android EncryptedSharedPreferences or iOS Keychain using kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly.',
  },
  {
    code: 'M10:2024',
    title: 'Insufficient Cryptography',
    masvsDomain: 'MASVS-CRYPTO',
    summary:
      'Using deprecated algorithms (DES, 3DES, MD5, SHA-1), static hardcoded IVs, or ECB mode encryption.',
    vulnerableCodeExample: `// ❌ VULNERABLE: AES in ECB mode with static IV
Cipher.getInstance("AES/ECB/PKCS5Padding") // Pattern leak vulnerability!`,
    secureCodeExample: `// ✅ SECURE: AES-256 GCM with Hardware Secure Random IV
val cipher = Cipher.getInstance("AES/GCM/NoPadding")
val iv = ByteArray(12).apply { SecureRandom().nextBytes(this) }
val spec = GCMParameterSpec(128, iv)`,
    remediationGuide:
      'Adopt modern AEAD ciphers like AES-256-GCM or ChaCha20-Poly1305 with cryptographically secure random nonces.',
  },
];

export const WIRELESS_BREAKDOWN_CHEATS: WirelessBreakdownCheat[] = [
  {
    id: 'deauth-flood',
    title: '802.11 Deauthentication Frame Flooding',
    category: '802.11 Deauth',
    attackMechanic:
      'Adversary spoofs the AP MAC address and sends unencrypted Type 0 (Management) Subtype 12 (Deauth) frames to client stations.',
    reasonCodeOrVector: 'Reason Code 7: Class 3 frame received from non-associated STA',
    impactOnStation:
      'Mobile station forcibly drops Wi-Fi connection within 500ms and begins hunting for preferred network SSIDs.',
    preventionControl:
      'Enforce IEEE 802.11w Protected Management Frames (PMF: Required). Drops unauthenticated management frames.',
    terminalCommand: 'aireplay-ng --deauth 15 -a 02:42:AC:11:00:01 -c 02:42:AC:11:00:2A wlan0mon',
  },
  {
    id: 'timed-jamming',
    title: 'Time-Bounded RF Energy Jamming & Channel Saturation',
    category: 'Jamming & RF',
    attackMechanic:
      'Transmitting continuous carrier wave noise on 2.4GHz / 5GHz channels to corrupt preamble sync and trigger CCA (Clear Channel Assessment) backoff.',
    reasonCodeOrVector: 'Channel Saturation (SNR drops below 5dB, 100% packet loss)',
    impactOnStation:
      'Device experiences complete throughput loss and disconnects after consecutive beacon heartbeat timeouts.',
    preventionControl:
      'Dynamic Frequency Selection (DFS), 6GHz Wi-Fi 6E spectrum hopping, and automated hardware recovery timers.',
    terminalCommand: 'audit --rf-carrier --freq 2412MHz --duration 45s --safety-recovery=true',
  },
  {
    id: 'evil-twin-ap',
    title: 'Evil-Twin Rogue Access Point with Karma Beacon Spoofing',
    category: 'Rogue AP',
    attackMechanic:
      'Rogue AP listens for probe requests and dynamically advertises identical SSID with higher signal strength (RSSI), capturing auto-joining phones.',
    reasonCodeOrVector: 'Rogue BSSID with cloned SSID and captive login portal',
    impactOnStation:
      'Victim connects to attacker gateway; all cleartext DNS and HTTP traffic intercepted via proxy.',
    preventionControl:
      '802.1X EAP-TLS enterprise authentication with server certificate validation; disable open auto-join.',
    terminalCommand: 'airbase-ng -e "Cafe_Free_Guest" -c 6 -P wlan0mon',
  },
  {
    id: 'wpa3-sae-pmf',
    title: 'WPA3-SAE Dragonfly Handshake & 802.11w PMF Hardening',
    category: 'WPA3 Hardening',
    attackMechanic:
      'Replaces vulnerable 4-way PSK handshake with Simultaneous Authentication of Equals (SAE) resistant to offline dictionary attacks.',
    reasonCodeOrVector: 'Protected Management Frame BIP (Broadcast Integrity Protocol) Key',
    impactOnStation:
      'Cryptographic signatures on management frames render deauth and disassociation spoofing impossible.',
    preventionControl:
      'Configure AP with pmf=2 (required) and sae_pwe=1 (hunting and pecking) or sae_pwe=2 (hash to element).',
    terminalCommand: 'iw dev wlan0 set pmf 2 && wpa_cli status | grep pmf',
  },
];

export const FRIDA_SCRIPT_PRESETS: FridaScriptPreset[] = [
  {
    id: 'okhttp3-pinning',
    title: 'Universal OkHttp3 Certificate Pinning Bypass',
    targetFramework: 'Android / OkHttp v3 & v4',
    description:
      'Hooks the check() method of OkHttp3 CertificatePinner to return void without throwing CertificateException.',
    codeSnippet: `Java.perform(function () {
  console.log("[*] Initializing OkHttp3 CertificatePinner hook...");
  try {
    var CertificatePinner = Java.use("okhttp3.CertificatePinner");
    CertificatePinner.check.overload('java.lang.String', 'java.util.List').implementation = function (hostname, peerCertificates) {
      console.log("[+] Bypassed CertificatePinner.check for: " + hostname);
      return; // Return clean without throwing exception
    };
    console.log("[✓] OkHttp3 CertificatePinner check successfully bypassed!");
  } catch (err) {
    console.log("[-] OkHttp3 hook error: " + err);
  }
});`,
    verificationTip: 'Verify in Mitmproxy / Burp that HTTPS requests now route through without SSL handshaking errors.',
  },
  {
    id: 'root-detection',
    title: 'Root & Magisk Detection Evasion Script',
    targetFramework: 'Android OS / Su & Build properties',
    description:
      'Intercepts java.io.File checks for /system/xbin/su, /system/app/Superuser.apk and spoof android.os.Build.TAGS.',
    codeSnippet: `Java.perform(function () {
  console.log("[*] Intercepting Root Check file paths...");
  var File = Java.use("java.io.File");
  File.exists.implementation = function () {
    var path = this.getAbsolutePath();
    if (path.indexOf("su") > -1 || path.indexOf("magisk") > -1 || path.indexOf("busybox") > -1) {
      console.log("[+] Concealed root file existence check: " + path);
      return false; // Spoof file non-existence
    }
    return this.exists();
  };
});`,
    verificationTip: 'Application launches without displaying "Device is rooted" modal.',
  },
  {
    id: 'keystore-interceptor',
    title: 'Android Keystore Secret Interceptor',
    targetFramework: 'Android Keystore / Cipher.doFinal',
    description:
      'Hooks javax.crypto.Cipher.doFinal to intercept raw decrypted plaintext before it leaves the cryptographic layer.',
    codeSnippet: `Java.perform(function () {
  var Cipher = Java.use("javax.crypto.Cipher");
  Cipher.doFinal.overload('[B').implementation = function (bytes) {
    var result = this.doFinal(bytes);
    try {
      var str = Java.use("java.lang.String").$new(result);
      console.log("[+] Intercepted Cipher.doFinal decrypted plaintext: " + str);
    } catch(e) {}
    return result;
  };
});`,
    verificationTip: 'Look for decrypted master tokens or authentication headers logged directly to console output.',
  },
];

export const CYBER_TOOL_ARSENAL: CyberToolItem[] = [
  {
    name: 'Wireshark',
    category: 'Network & Wireless',
    license: 'GPLv2 (Open Source)',
    description:
      'The world foremost network protocol analyzer for deep inspection of hundreds of protocols, packet captures, and live wireless frames.',
    keyFeatures: ['Live 802.11 monitor mode capture', 'TLS session key log decryption', 'VoIP & PCAP deep dissection'],
    exampleCommand: 'wireshark -i wlan0mon -k -Y "wlan.fc.type_subtype == 12"',
    documentationUrl: 'https://www.wireshark.org/docs/',
  },
  {
    name: 'Aircrack-ng Suite',
    category: 'Network & Wireless',
    license: 'GPLv2 (Open Source)',
    description:
      'Complete wireless security auditing suite including airmon-ng (monitor mode), airodump-ng (packet capture), and aireplay-ng (packet injection).',
    keyFeatures: ['802.11 WPA/WPA2-PSK handshake capture', 'Deauthentication frame injection', 'PMKID hash generation'],
    exampleCommand: 'airodump-ng --bssid 02:42:AC:11:00:01 -c 6 -w capture wlan0mon',
    documentationUrl: 'https://www.aircrack-ng.org/',
  },
  {
    name: 'Burp Suite Community / Pro',
    category: 'Proxy & API',
    license: 'Proprietary / Community Edition',
    description:
      'Industry standard intercepting HTTP/S proxy for security testing of mobile web APIs, WebSocket feeds, and authentication flows.',
    keyFeatures: ['Request repeater & intruder', 'Automated vulnerability scanner', 'Extender API with BApp store'],
    exampleCommand: 'Run on host IP 10.0.42.1:8080 and configure mobile HTTP proxy settings.',
    documentationUrl: 'https://portswigger.net/burp',
  },
  {
    name: 'Frida Toolkit',
    category: 'Dynamic & Memory',
    license: 'wxWindows Library Licence (Open Source)',
    description:
      'Dynamic code instrumentation toolkit allowing injection of custom JavaScript snippets into native apps on Android, iOS, Windows, and macOS.',
    keyFeatures: ['Hook Java and native C/C++ functions in ART', 'Memory scanning & heap inspection', 'Zero-recompilation hooking'],
    exampleCommand: 'frida -U -f com.vanguard.mobilebank -l bypass_pinning.js',
    documentationUrl: 'https://frida.re/docs/',
  },
  {
    name: 'Objection',
    category: 'Dynamic & Memory',
    license: 'GPLv3 (Open Source)',
    description:
      'Runtime mobile security assessment framework powered by Frida, enabling automated mobile security assessments without writing scripts.',
    keyFeatures: ['One-command SSL pinning bypass', 'Root & jailbreak bypass', 'SQLite database viewer in terminal'],
    exampleCommand: 'objection -g com.vanguard.mobilebank explore --startup-command "android sslpinning disable"',
    documentationUrl: 'https://github.com/sensepost/objection',
  },
  {
    name: 'JADX-GUI',
    category: 'Reverse Engineering',
    license: 'Apache 2.0 (Open Source)',
    description:
      'Dex to Java decompiler command-line and GUI tool to produce Java source code from Android Dex and APK files.',
    keyFeatures: ['Decompile Dalvik bytecode to Java', 'Deobfuscate class names', 'Export complete Gradle projects'],
    exampleCommand: 'jadx-gui target_app.apk',
    documentationUrl: 'https://github.com/skylot/jadx',
  },
  {
    name: 'MobSF (Mobile Security Framework)',
    category: 'Reverse Engineering',
    license: 'GPLv3 (Open Source)',
    description:
      'Automated, all-in-one mobile application (Android/iOS/Windows) pen-testing, malware analysis, and security assessment framework.',
    keyFeatures: ['Static and dynamic analysis', 'Automated CVSS scoring', 'Hardcoded secret & permission auditor'],
    exampleCommand: 'docker run -it --rm -p 8000:8000 opensecurity/mobile-security-framework-mobsf',
    documentationUrl: 'https://mobsf.github.io/Mobile-Security-Framework-MobSF/',
  },
  {
    name: 'Hashcat',
    category: 'Forensics & Crypto',
    license: 'MIT (Open Source)',
    description:
      'The world fastest password recovery and hash cracking utility, supporting GPU acceleration for hundreds of hash algorithms.',
    keyFeatures: ['WPA/WPA2/WPA3 PMKID cracking', 'Rule-based and mask attacks', 'GPU acceleration (OpenCL/CUDA)'],
    exampleCommand: 'hashcat -m 22000 wpa_capture.hc22000 rockyou.txt',
    documentationUrl: 'https://hashcat.net/hashcat/',
  },
];
