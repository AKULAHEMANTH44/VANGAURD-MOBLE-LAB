import { CurriculumModule, DefenseReference, GlossaryTerm } from '../types/lab';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: 'open-wifi-sniffing',
    numberLabel: '01.',
    tier: 'Small',
    category: 'Network Hygiene',
    title: 'Open Wi-Fi & Unencrypted Traffic',
    durationMinutes: 6,
    owaspRef: 'OWASP M5 · Insecure Communication',
    targetLayer: 'network',
    summary:
      'Learn how public hotspots without encryption expose plain HTTP requests and how TLS prevents passive packet reading.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'wifi-1',
        label: 'Discover active wireless link',
        command: 'netscan --interface wlan0 --passive',
        explanation:
          'Check whether the virtual phone is broadcasting traffic over an open, unencrypted access point.',
        terminalOutput: [
          '[sandbox] Scanning simulated wireless interface wlan0...',
          'SSID: "Cafe_Free_Guest" | Security: OPEN (No WPA2/WPA3)',
          'Client: 10.0.42.18 (Virtual Target Phone) -> Gateway: 10.0.42.1',
        ],
        impactSummary: 'Open access point detected with zero link-layer encryption.',
      },
      {
        id: 'wifi-2',
        label: 'Inspect unencrypted HTTP headers',
        command: 'capture --protocol http --filter host=10.0.42.18',
        explanation:
          'Observe how legacy non-HTTPS requests reveal session headers and form fields in readable text.',
        terminalOutput: [
          '[sandbox] Capturing simulated HTTP frames...',
          'GET http://legacy-portal.example/profile HTTP/1.1',
          'Header exposed: Authorization: Bearer demo_session_token_9481',
        ],
        impactSummary: 'Plaintext HTTP session token observed in simulated packet stream.',
      },
      {
        id: 'wifi-3',
        label: 'Verify encrypted HTTPS contrast',
        command: 'capture --protocol tls --filter host=10.0.42.18',
        explanation:
          'Compare an HTTPS connection where the payload remains unreadable ciphertext to any network observer.',
        terminalOutput: [
          '[sandbox] Inspecting TLS 1.3 handshake...',
          'Server: api.vanguard-bank.example:443',
          'Payload: [Encrypted Application Data — 412 bytes unreadable]',
        ],
        impactSummary: 'TLS 1.3 protects payload confidentiality even on untrusted Wi-Fi.',
      },
    ],
    defenseTitle: 'Enforce HTTPS & Trusted VPN Tunneling',
    defenseExplanation:
      'Disable automatic joining on open Wi-Fi networks, enforce strict TLS 1.3 in app transport configs, and route untrusted hotspot traffic through an encrypted VPN tunnel.',
    defenseCommand: 'harden --network tls-only --disable-autojoin',
    defenseOutput: [
      '[defense] Cleartext HTTP traffic blocked by OS Network Security Config.',
      '[defense] Open SSID auto-join disabled. Encrypted VPN tunnel active.',
    ],
    quiz: {
      prompt: 'Why can an observer on an open Wi-Fi network read an HTTP request but not an HTTPS request?',
      options: [
        'HTTPS encrypts the payload end-to-end with TLS before it leaves the phone',
        'HTTP uses a slower cellular tower frequency than HTTPS',
        'Open Wi-Fi automatically deletes HTTP cookies after 5 seconds',
      ],
      correctIndex: 0,
      explanation:
        'TLS wraps the HTTP payload in strong encryption, preventing anyone on the shared radio channel from reading tokens or form contents.',
    },
  },
  {
    id: 'smishing-link-analysis',
    numberLabel: '02.',
    tier: 'Small',
    category: 'Social Engineering',
    title: 'SMS Phishing & Lookalike Domains',
    durationMinutes: 5,
    owaspRef: 'NIST SP 800-124 · User Threat Surface',
    targetLayer: 'auth',
    summary:
      'Analyze deceptive SMS links (smishing) using domain inspection techniques before a user taps a spoofed login page.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'sms-1',
        label: 'Inspect incoming message payload',
        command: 'sms-audit --message-id msg_402',
        explanation:
          'Examine the sender header and embedded URL inside a simulated urgent delivery alert.',
        terminalOutput: [
          '[sandbox] Sender: +1-555-0199 (Unverified short-code alias)',
          'Body: "Parcel held at customs. Confirm address: https://post-verify-id.example-login.test/track"',
        ],
        impactSummary: 'Urgency framing paired with an unfamiliar multi-hyphenated domain.',
      },
      {
        id: 'sms-2',
        label: 'Parse true root domain',
        command: 'dns-parse --url "https://post-verify-id.example-login.test/track"',
        explanation:
          'Separate deceptive subdomains from the actual registered domain that controls the server.',
        terminalOutput: [
          '[sandbox] Subdomain decoy: post-verify-id',
          '[sandbox] Registered root domain: example-login.test (Created 2 days ago)',
          'Match against official carrier domain: MISMATCH',
        ],
        impactSummary: 'Spoofed subdomain disguises an unrelated newly registered domain.',
      },
      {
        id: 'sms-3',
        label: 'Trace credential harvest risk',
        command: 'form-check --target example-login.test',
        explanation:
          'See how entering credentials on a spoofed mobile browser page hands tokens directly to an attacker.',
        terminalOutput: [
          '[sandbox] Simulated DOM check: Form action posts to external collector',
          'Password autofill status: Blocked by browser domain mismatch!',
        ],
        impactSummary: 'Password managers refuse to autofill on mismatched domains—a reliable red flag.',
      },
    ],
    defenseTitle: 'Enable Domain-Bound Passkeys & Link Previews',
    defenseExplanation:
      'Use hardware-backed passkeys or password managers bound to exact cryptographic origins, and turn off automatic rich link previews in messaging apps.',
    defenseCommand: 'harden --auth passkey-only --disable-sms-preview',
    defenseOutput: [
      '[defense] Phishing-resistant FIDO2/Passkey verification enforced.',
      '[defense] Rich SMS link pre-fetching disabled to prevent silent tracking.',
    ],
    quiz: {
      prompt: 'In the URL "https://bank-secure.verify-portal.test", which domain actually owns the server?',
      options: [
        'verify-portal.test',
        'bank-secure',
        'https',
      ],
      correctIndex: 0,
      explanation:
        'The registered domain immediately before the path ("verify-portal.test") determines who controls the server; anything before it is just a subdomain label.',
    },
  },
  {
    id: 'lockscreen-exposure',
    numberLabel: '03.',
    tier: 'Small',
    category: 'Physical & Device Hygiene',
    title: 'Lockscreen Previews & Weak PINs',
    durationMinutes: 5,
    owaspRef: 'OWASP M1 · Improper Credential Usage',
    targetLayer: 'auth',
    summary:
      'Understand how 4-digit PIN patterns and full lockscreen notification previews leak two-factor codes without unlocking the phone.',
    visualDiagramType: 'architecture',
    steps: [
      {
        id: 'lock-1',
        label: 'Check lockscreen notification policy',
        command: 'device-audit --surface lockscreen',
        explanation:
          'Inspect whether sensitive verification codes appear directly on the locked display.',
        terminalOutput: [
          '[sandbox] Lockscreen policy: SHOW_ALL_CONTENT',
          '[sandbox] Simulated banner visible while locked: "Your 2FA code is 884210"',
        ],
        impactSummary: 'One-time passcodes can be read physically without bypassing screen lock.',
      },
      {
        id: 'lock-2',
        label: 'Measure PIN entropy',
        command: 'auth-entropy --pin-length 4 --cooldown off',
        explanation:
          'Calculate how small numeric PIN spaces behave when hardware rate-limiting is misconfigured.',
        terminalOutput: [
          '[sandbox] 4-digit numeric space: 10,000 combinations',
          '[sandbox] Top 20 predictable PINs (1234, 0000, 2580) cover ~26% of defaults',
        ],
        impactSummary: 'Short 4-digit PINs offer weak protection against shoulder-surfing or guessing.',
      },
      {
        id: 'lock-3',
        label: 'Verify hardware Secure Enclave throttle',
        command: 'enclave-check --mode exponential-backoff',
        explanation:
          'Observe how modern mobile hardware enforces delays and wipe thresholds inside the isolated security chip.',
        terminalOutput: [
          '[sandbox] Hardware TEE/Secure Enclave active',
          'Attempt delay after 5 failures: 60s -> 300s -> wipe after 10 failures',
        ],
        impactSummary: 'Hardware-backed exponential backoff stops rapid brute-force attempts.',
      },
    ],
    defenseTitle: 'Hide Sensitive Previews & Use 8+ Character Passcode',
    defenseExplanation:
      'Set lockscreen notifications to hide sensitive content when locked, replace 4-digit PINs with an alphanumeric passcode, and replace SMS 2FA with an authenticator app.',
    defenseCommand: 'harden --lockscreen redact --passcode alphanumeric',
    defenseOutput: [
      '[defense] Lockscreen notification bodies redacted until biometric unlock.',
      '[defense] Alphanumeric passcode + Secure Enclave rate limit verified.',
    ],
    quiz: {
      prompt: 'Which change immediately prevents someone glancing at a locked phone from stealing an SMS 2FA code?',
      options: [
        'Setting lockscreen notifications to hide sensitive content until unlocked',
        'Lowering screen brightness to 20%',
        'Turning off Bluetooth after midnight',
      ],
      correctIndex: 0,
      explanation:
        'Redacting notification content on the lockscreen prevents codes from appearing until the owner authenticates.',
    },
  },
  {
    id: 'overprivileged-permissions',
    numberLabel: '04.',
    tier: 'Intermediate',
    category: 'App Sandbox',
    title: 'Over-Privileged App Permissions',
    durationMinutes: 7,
    owaspRef: 'OWASP M6 · Inadequate Privacy Controls',
    targetLayer: 'app',
    summary:
      'Audit mobile app manifests to spot unnecessary access to contacts, microphone, and background location.',
    visualDiagramType: 'architecture',
    steps: [
      {
        id: 'perm-1',
        label: 'Dump simulated app manifest permissions',
        command: 'manifest-inspect --app com.utility.brighttorch',
        explanation:
          'List every OS permission requested by a simple utility app on the virtual device.',
        terminalOutput: [
          '[sandbox] App: BrightTorch Utility v1.2',
          'Declared permissions: CAMERA, ACCESS_FINE_LOCATION, READ_CONTACTS, RECORD_AUDIO, RECEIVE_BOOT_COMPLETED',
        ],
        impactSummary: 'A flashlight app requests contacts, microphone, and continuous GPS location.',
      },
      {
        id: 'perm-2',
        label: 'Trace background data collection',
        command: 'runtime-trace --app com.utility.brighttorch --window 30s',
        explanation:
          'Check which sensitive APIs the app invokes while running minimized in the background.',
        terminalOutput: [
          '[sandbox] Background call: LocationManager.getLastKnownLocation() -> 37.7749, -122.4194',
          '[sandbox] Outbound SDK telemetry payload queued (device_id + contact_hash)',
        ],
        impactSummary: 'Excessive permissions allow silent profiling unrelated to core app function.',
      },
      {
        id: 'perm-3',
        label: 'Apply principle of least privilege',
        command: 'sandbox-enforce --app com.utility.brighttorch --least-privilege',
        explanation:
          'Simulate revoking non-essential runtime grants while verifying the core flashlight feature still works.',
        terminalOutput: [
          '[sandbox] Revoked: READ_CONTACTS, ACCESS_FINE_LOCATION, RECORD_AUDIO',
          '[sandbox] Hardware torch toggle test: PASS (Flashlight operates normally)',
        ],
        impactSummary: 'Stripping unrelated permissions removes data exposure without breaking utility.',
      },
    ],
    defenseTitle: 'Apply Least-Privilege Runtime Permissions',
    defenseExplanation:
      'Grant "Only while using the app" for location/camera, deny contacts/microphone for unrelated utilities, and enable OS auto-revoke for unused apps.',
    defenseCommand: 'harden --permissions revoke-excess --auto-reset on',
    defenseOutput: [
      '[defense] Non-essential permissions revoked for 2 third-party packages.',
      '[defense] OS background permission auto-reset enabled.',
    ],
    quiz: {
      prompt: 'What is the Principle of Least Privilege in mobile app security?',
      options: [
        'An app should only receive the minimum permissions strictly required for its stated function',
        'All apps should share one administrator folder so backups run faster',
        'Users should grant all permissions once during install to avoid popups',
      ],
      correctIndex: 0,
      explanation:
        'Minimizing granted permissions limits the blast radius if an app contains buggy third-party SDKs or malicious code.',
    },
  },
  {
    id: 'cleartext-local-storage',
    numberLabel: '05.',
    tier: 'Intermediate',
    category: 'Data Storage',
    title: 'Cleartext Local Storage & Token Leaks',
    durationMinutes: 8,
    owaspRef: 'OWASP M9 · Insecure Data Storage',
    targetLayer: 'storage',
    summary:
      'Examine how storing session secrets in plain XML/plist preference files exposes accounts during backups or sandbox breaches.',
    visualDiagramType: 'enclave',
    steps: [
      {
        id: 'store-1',
        label: 'Inspect app sandbox preference files',
        command: 'fs-inspect --path /data/app/shopdemo/shared_prefs.xml',
        explanation:
          'Read a simulated application config file to see how developers sometimes store API keys and user tokens.',
        terminalOutput: [
          '[sandbox] Reading /data/app/shopdemo/shared_prefs.xml...',
          '<string name="auth_refresh_token">rk_live_demo_8812a9f4c</string>',
          '<string name="last_pin_hash">plaintext_4829</string>',
        ],
        impactSummary: 'Sensitive refresh token stored unencrypted in standard preference storage.',
      },
      {
        id: 'store-2',
        label: 'Check cloud/local backup flags',
        command: 'backup-check --app com.shopdemo.mobile',
        explanation:
          'Test whether allowBackup is enabled, which could copy unencrypted tokens off the device.',
        terminalOutput: [
          '[sandbox] Manifest attribute: android:allowBackup="true"',
          '[sandbox] Unencrypted shared_prefs.xml included in unencrypted backup archive!',
        ],
        impactSummary: 'Misconfigured backup flags replicate plaintext secrets outside hardware protection.',
      },
      {
        id: 'store-3',
        label: 'Move secret into Hardware Keystore',
        command: 'keystore-migrate --key auth_refresh_token --alg AES-256-GCM',
        explanation:
          'Wrap the token using an OS Keystore / Keychain key bound to the device Trusted Execution Environment.',
        terminalOutput: [
          '[sandbox] Key generated inside Hardware Security Module (non-exportable)',
          '[sandbox] Stored ciphertext blob: 9f8a22c1... (Unusable outside this device)',
        ],
        impactSummary: 'Hardware-backed encryption prevents offline extraction of stored credentials.',
      },
    ],
    defenseTitle: 'Use OS Keystore / Keychain & Disable Plain Backups',
    defenseExplanation:
      'Never store tokens in SharedPreferences, UserDefaults, or SQLite in plaintext. Encrypt secrets via Android Keystore / iOS Keychain and exclude secret stores from backups.',
    defenseCommand: 'harden --storage hardware-keystore --backup-exclude secrets',
    defenseOutput: [
      '[defense] Secrets migrated to AES-256-GCM hardware-backed keystore.',
      '[defense] Sensitive preference files excluded from external backups.',
    ],
    quiz: {
      prompt: 'Where should a mobile app store sensitive authentication refresh tokens?',
      options: [
        'In the platform hardware-backed Keychain / Keystore',
        'In an unencrypted JSON file inside public Downloads',
        'Hardcoded inside the app UI string table',
      ],
      correctIndex: 0,
      explanation:
        'Platform Keychain and Keystore APIs protect secret material using hardware-isolated cryptographic keys.',
    },
  },
  {
    id: 'deep-link-hijacking',
    numberLabel: '06.',
    tier: 'Intermediate',
    category: 'App IPC & Routing',
    title: 'Insecure Deep Links & Intent Hijacking',
    durationMinutes: 8,
    owaspRef: 'OWASP M8 · Security Misconfiguration',
    targetLayer: 'app',
    summary:
      'Discover how unvalidated custom URL schemes (myapp://) allow rogue links to redirect payments or trigger sensitive screens.',
    visualDiagramType: 'architecture',
    steps: [
      {
        id: 'link-1',
        label: 'Enumerate exported URL handlers',
        command: 'ipc-scan --scheme walletdemo://',
        explanation:
          'Inspect how the virtual wallet app registers custom URI schemes in its routing manifest.',
        terminalOutput: [
          '[sandbox] Registered custom scheme: walletdemo://transfer?to=...&amount=...',
          '[sandbox] Verification: Unverified custom scheme (No App Links / Universal Links)',
        ],
        impactSummary: 'Any installed app or web link can invoke the unverified custom scheme.',
      },
      {
        id: 'link-2',
        label: 'Simulate untrusted parameter injection',
        command: 'uri-test --invoke "walletdemo://transfer?to=unknown_acct&amount=500&autoconfirm=true"',
        explanation:
          'Test whether the target screen blindly trusts query parameters without user confirmation.',
        terminalOutput: [
          '[sandbox] Target Activity opened directly without PIN prompt!',
          '[sandbox] Warning: Parameter autoconfirm=true bypassed review dialog.',
        ],
        impactSummary: 'Blindly trusting deep-link parameters allows unauthorized state transitions.',
      },
      {
        id: 'link-3',
        label: 'Validate Universal / App Links',
        command: 'applink-verify --domain walletdemo.example',
        explanation:
          'Verify HTTPS-based App Links / Universal Links backed by a signed server-side assetlinks.json file.',
        terminalOutput: [
          '[sandbox] Checking /.well-known/assetlinks.json...',
          '[sandbox] Cryptographic SHA-256 fingerprint matched! Ownership verified.',
        ],
        impactSummary: 'Cryptographically verified HTTPS links prevent scheme squatting by rogue apps.',
      },
    ],
    defenseTitle: 'Enforce Verified HTTPS App Links & Re-Authentication',
    defenseExplanation:
      'Use verified HTTPS App Links / Universal Links instead of raw custom schemes, strictly validate all incoming URI parameters, and require biometric/PIN confirmation for sensitive actions.',
    defenseCommand: 'harden --ipc verify-applinks --require-confirm',
    defenseOutput: [
      '[defense] Unverified custom schemes disabled; HTTPS App Links verified.',
      '[defense] Explicit user confirmation gate enforced on sensitive routes.',
    ],
    quiz: {
      prompt: 'Why are HTTPS App Links / Universal Links safer than raw custom schemes like myapp://?',
      options: [
        'They cryptographically verify domain ownership via a server-hosted manifest file',
        'They compress images 10x faster over cellular networks',
        'They bypass the mobile operating system sandbox completely',
      ],
      correctIndex: 0,
      explanation:
        'Verified HTTPS links bind your app package signature to a domain you control, preventing another app from claiming your scheme.',
    },
  },
  {
    id: 'mitm-captive-portal',
    numberLabel: '07.',
    tier: 'Elevated',
    category: 'Network Interception',
    title: 'Rogue Access Point & MitM Simulation',
    durationMinutes: 9,
    owaspRef: 'OWASP M5 · Insecure Communication',
    targetLayer: 'network',
    summary:
      'Simulate how an "Evil Twin" hotspot intercepts traffic and how strict DNS-over-TLS and certificate checks defeat tampering.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'mitm-1',
        label: 'Detect twin SSID broadcast',
        command: 'rf-monitor --ssid "Airport_WiFi"',
        explanation:
          'Compare BSSID hardware addresses when two routers advertise the same familiar network name.',
        terminalOutput: [
          '[sandbox] BSSID 00:1A:2B:3C:4D:5E | Channel 6 | Signal -64dBm (Official)',
          '[sandbox] BSSID DE:AD:BE:EF:11:22 | Channel 6 | Signal -38dBm (Rogue Twin!)',
        ],
        impactSummary: 'Stronger spoofed signal attempts to lure the phone onto an attacker-controlled gateway.',
      },
      {
        id: 'mitm-2',
        label: 'Attempt TLS downgrade / proxy spoof',
        command: 'proxy-probe --target 10.0.42.18 --cert rogue-ca.pem',
        explanation:
          'Simulate presenting an untrusted self-signed certificate during an intercepted HTTPS request.',
        terminalOutput: [
          '[sandbox] Presenting spoofed certificate for login.example...',
          '[sandbox] OS Trust Store check: REJECTED (Issuer not in system root store)',
          '[sandbox] Legacy WebView check: WARNING — ignores SSL error in misconfigured code!',
        ],
        impactSummary: 'Correct OS trust verification blocks rogue CAs, whereas broken error handlers silently accept them.',
      },
      {
        id: 'mitm-3',
        label: 'Enable Private DNS (DoT) & strict validation',
        command: 'dns-verify --mode dns-over-tls --strict-ca',
        explanation:
          'Route DNS lookups over encrypted TLS so a rogue gateway cannot silently redirect domain names.',
        terminalOutput: [
          '[sandbox] Private DNS (DoT) verified with dns.quad9.net',
          '[sandbox] DNS spoofing attempt blocked; TLS certificate errors terminate connection.',
        ],
        impactSummary: 'Encrypted DNS plus strict certificate validation neutralizes gateway tampering.',
      },
    ],
    defenseTitle: 'Enforce Strict TLS Validation & Private DNS',
    defenseExplanation:
      'Never override SSL/TLS error handlers in app code, disable untrusted user-installed root CAs for production traffic, and enable OS Private DNS (DNS-over-TLS).',
    defenseCommand: 'harden --network private-dns --strict-tls',
    defenseOutput: [
      '[defense] Private DNS (DoT) locked to encrypted resolver.',
      '[defense] Untrusted certificate chains fail closed immediately.',
    ],
    quiz: {
      prompt: 'What happens if a mobile app overrides onReceivedSslError() to "proceed anyway"?',
      options: [
        'Any attacker with a fake certificate on the network can silently intercept encrypted traffic',
        'The phone battery charges faster during uploads',
        'The server automatically upgrades to quantum encryption',
      ],
      correctIndex: 0,
      explanation:
        'Ignoring TLS validation errors completely defeats HTTPS authentication, enabling silent Man-in-the-Middle interception.',
    },
  },
  {
    id: 'certificate-pinning',
    numberLabel: '08.',
    tier: 'Elevated',
    category: 'Transport Layer',
    title: 'Missing Certificate Pinning Audit',
    durationMinutes: 9,
    owaspRef: 'OWASP M5 · Transport Protection',
    targetLayer: 'network',
    summary:
      'Understand why user-installed proxy certificates can inspect unpinned apps and how SPKI public-key pinning closes the gap.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'pin-1',
        label: 'Check user trust store status',
        command: 'trust-audit --inspect-user-ca',
        explanation:
          'See whether a diagnostic debugging CA is trusted by the target application.',
        terminalOutput: [
          '[sandbox] User CA installed: "Lab_Inspection_Proxy_CA"',
          '[sandbox] App Network Config: trusts user-added certificates in release build!',
        ],
        impactSummary: 'Release app trusts user-added CAs, allowing full TLS proxy inspection.',
      },
      {
        id: 'pin-2',
        label: 'Inspect intercepted API response',
        command: 'tls-proxy --capture-endpoint /api/v1/account',
        explanation:
          'Observe how an unpinned client accepts the proxy certificate and leaks API structure and bearer headers.',
        terminalOutput: [
          '[sandbox] Proxy TLS handshake succeeded with Lab_Inspection_Proxy_CA',
          '[sandbox] Captured JSON response: { "tier": "admin_preview", "session": "..." }',
        ],
        impactSummary: 'Sensitive API endpoints can be mapped and replayed when pinning is absent.',
      },
      {
        id: 'pin-3',
        label: 'Enforce SPKI public-key pinning',
        command: 'pin-verify --spki sha256/PrimaryKeyHash== --backup sha256/BackupKeyHash==',
        explanation:
          'Verify the server public key fingerprint against pinned hashes baked into the app.',
        terminalOutput: [
          '[sandbox] Server SPKI hash != pinned hash list',
          '[sandbox] Connection aborted at TLS handshake before any HTTP bytes sent.',
        ],
        impactSummary: 'Public-key pinning rejects even trusted-store proxy CAs when hashes mismatch.',
      },
    ],
    defenseTitle: 'Deploy Dual-Pin SPKI Rotation & System-Only CAs',
    defenseExplanation:
      'Restrict release builds to system CAs only, and pin both a primary and backup SPKI public-key hash so key rotation never bricks legitimate users.',
    defenseCommand: 'harden --tls system-ca-only --pin-spki dual',
    defenseOutput: [
      '[defense] User-installed CAs ignored in release transport policy.',
      '[defense] Primary + backup SPKI pins active.',
    ],
    quiz: {
      prompt: 'Why should certificate pinning always include at least one backup pin hash?',
      options: [
        'So rotating or renewing the server certificate does not lock out existing app users',
        'Because mobile CPUs require two hashes to calculate Wi-Fi signal strength',
        'To allow unencrypted HTTP connections on weekends',
      ],
      correctIndex: 0,
      explanation:
        'A backup pin ensures seamless continuity during scheduled or emergency certificate key rotations.',
    },
  },
  {
    id: 'adb-network-bridge',
    numberLabel: '09.',
    tier: 'Elevated',
    category: 'Device Bridge',
    title: 'Exposed Debug Bridge (ADB over Network)',
    durationMinutes: 8,
    owaspRef: 'OWASP M8 · Exposed Debug Services',
    targetLayer: 'bridge',
    summary:
      'Learn why leaving USB or wireless developer debugging bridges open on public networks exposes full shell control.',
    visualDiagramType: 'architecture',
    steps: [
      {
        id: 'adb-1',
        label: 'Scan local subnet for debug port 5555',
        command: 'port-scan --target 10.0.42.18 --ports 5555,5037',
        explanation:
          'Check if the virtual developer phone left wireless debug bridge ports listening on LAN.',
        terminalOutput: [
          '[sandbox] Port 5555/tcp: OPEN (Simulated ADB Daemon)',
          '[sandbox] Port 5037/tcp: FILTERED',
        ],
        impactSummary: 'Open port 5555 indicates wireless developer bridge exposure on the local network.',
      },
      {
        id: 'adb-2',
        label: 'Inspect RSA key authorization status',
        command: 'bridge-probe --port 5555 --check-auth',
        explanation:
          'Verify whether the device requires cryptographic host RSA confirmation or accepts unauthorized commands.',
        terminalOutput: [
          '[sandbox] Host authorization: BYPASSED in misconfigured dev image',
          '[sandbox] Exposed capabilities: package list, logcat stream, shell access',
        ],
        impactSummary: 'Unauthorized bridge access compromises device integrity over the same Wi-Fi network.',
      },
      {
        id: 'adb-3',
        label: 'Disable wireless debug & revoke host keys',
        command: 'bridge-lock --disable-tcp --clear-authorized-hosts',
        explanation:
          'Shut down the TCP listener and clear trusted developer RSA keys.',
        terminalOutput: [
          '[sandbox] Port 5555/tcp: CLOSED',
          '[sandbox] Authorized developer RSA fingerprints cleared.',
        ],
        impactSummary: 'Closing the debug daemon eliminates remote bridge exposure immediately.',
      },
    ],
    defenseTitle: 'Disable Developer Debugging Outside Trusted Lab',
    defenseExplanation:
      'Turn off USB Debugging and Wireless Debugging after development tasks, revoke old authorized host keys regularly, and never ship debuggable=true builds.',
    defenseCommand: 'harden --bridge disable-adb --revoke-keys',
    defenseOutput: [
      '[defense] Wireless and USB debug bridges disabled.',
      '[defense] Port 5555 closed and host key cache wiped.',
    ],
    quiz: {
      prompt: 'What is the safest configuration for Developer Options and USB/Wireless Debugging on a daily-use phone?',
      options: [
        'Keep Developer Debugging turned off whenever not actively developing on a trusted machine',
        'Leave port 5555 open so apps load faster',
        'Share your host RSA debug key on public Wi-Fi',
      ],
      correctIndex: 0,
      explanation:
        'Disabling debugging when not in active development ensures no unauthorized host can connect via USB or wireless bridges.',
    },
  },
  {
    id: 'outdated-cve-patch',
    numberLabel: '10.',
    tier: 'High',
    category: 'OS Kernel & Patching',
    title: 'Outdated OS Patch Level & CVE Surface',
    durationMinutes: 9,
    owaspRef: 'NIST SP 800-124 · Patch & Lifecycle Management',
    targetLayer: 'os',
    summary:
      'Evaluate how unpatched media parsers and kernel drivers create known CVE exposure—and how security bulletins close them.',
    visualDiagramType: 'enclave',
    steps: [
      {
        id: 'cve-1',
        label: 'Read OS security patch level metadata',
        command: 'os-audit --check-patch-level',
        explanation:
          'Query the virtual phone firmware build date and compare it against the current security bulletin baseline.',
        terminalOutput: [
          '[sandbox] Build: ApexOS 12.1 | Security Patch: 2024-03-05 (33 months behind)',
          '[sandbox] Affected subsystems: MediaCodec parser, Wi-Fi firmware driver',
        ],
        impactSummary: 'Outdated firmware leaves publicly documented vulnerabilities unpatched.',
      },
      {
        id: 'cve-2',
        label: 'Cross-reference CVE advisory catalog',
        command: 'cve-match --subsystem mediacodec --patch 2024-03-05',
        explanation:
          'Map the simulated firmware version to known privilege-escalation and memory-corruption advisories.',
        terminalOutput: [
          '[sandbox] Match 1: CVE-SIM-1042 (High) — Malformed media header heap overflow',
          '[sandbox] Match 2: CVE-SIM-1109 (High) — Privilege boundary bypass in driver ioctl',
        ],
        impactSummary: 'Publicly known CVEs let attackers target predictable memory layouts on unpatched devices.',
      },
      {
        id: 'cve-3',
        label: 'Apply staged OTA security patch',
        command: 'ota-apply --bulletin 2026-12 --verify-signature',
        explanation:
          'Verify cryptographic OTA signature and observe how modern memory protections (PAC/MTE/ASLR) block exploitation.',
        terminalOutput: [
          '[sandbox] Verifying vendor Ed25519 OTA signature... VALID',
          '[sandbox] Patch level updated: 2026-12-05. Memory tagging & bounds checks active.',
        ],
        impactSummary: 'Timely signed OTA updates close known CVEs and harden kernel memory boundaries.',
      },
    ],
    defenseTitle: 'Maintain Current Security Patch Level & Memory Protections',
    defenseExplanation:
      'Use devices within active vendor security support windows, enable automatic signed security updates, and isolate media parsers in tightly restricted sandboxes.',
    defenseCommand: 'harden --os apply-ota --enable-auto-patch',
    defenseOutput: [
      '[defense] OS security patch level brought current (2026-12-05).',
      '[defense] Automatic security update verification enabled.',
    ],
    quiz: {
      prompt: 'Why is running a phone past its security patch end-of-life date dangerous even if you only install trusted apps?',
      options: [
        'Known vulnerabilities in network, Bluetooth, or media parsers remain publicly documented and unpatched',
        'The screen resolution drops automatically after 2 years',
        'Battery capacity increases memory overflow speed',
      ],
      correctIndex: 0,
      explanation:
        'Unpatched OS and baseband parsers can be reached through incoming messages, media files, or wireless frames without installing any new apps.',
    },
  },
  {
    id: 'sideload-binary-escalation',
    numberLabel: '11.',
    tier: 'High',
    category: 'Supply Chain & Execution',
    title: 'Unsigned Sideload & Accessibility Abuse',
    durationMinutes: 10,
    owaspRef: 'OWASP M7 · Insufficient Binary Protections',
    targetLayer: 'app',
    summary:
      'Trace how sideloaded unsigned packages request Accessibility Services to read screens—and how verified signing blocks tampering.',
    visualDiagramType: 'architecture',
    steps: [
      {
        id: 'side-1',
        label: 'Inspect package signature & origin',
        command: 'pkg-verify --file update_helper_mock.apk',
        explanation:
          'Check whether a downloaded installer package carries a trusted store signature or an untrusted self-signed key.',
        terminalOutput: [
          '[sandbox] Installer source: Browser Download (Unknown Source)',
          '[sandbox] Signature check: SELF-SIGNED / MISMATCH with official developer cert',
        ],
        impactSummary: 'Tampered or sideloaded binary lacks verified chain of trust.',
      },
      {
        id: 'side-2',
        label: 'Audit Accessibility & Device Admin hooks',
        command: 'capability-trace --pkg update_helper_mock.apk',
        explanation:
          'Observe why attackers target Accessibility Service permissions to simulate taps or scrape sensitive screens.',
        terminalOutput: [
          '[sandbox] Requested capability: BIND_ACCESSIBILITY_SERVICE (canReadWindowContent=true)',
          '[sandbox] Risk: Can observe banking screen UI & intercept tap confirmations.',
        ],
        impactSummary: 'Abused Accessibility privileges bypass standard app-to-app sandbox isolation.',
      },
      {
        id: 'side-3',
        label: 'Enforce verified signing & restricted settings',
        command: 'policy-enforce --block-unknown-sources --lock-accessibility',
        explanation:
          'Block sideloaded packages from requesting sensitive Accessibility or Device Admin grants.',
        terminalOutput: [
          '[sandbox] Unknown source install policy: BLOCKED',
          '[sandbox] Restricted Settings protection active for Accessibility bindings.',
        ],
        impactSummary: 'Restricting unknown sources and high-risk bindings blocks silent UI hijacking.',
      },
    ],
    defenseTitle: 'Block Untrusted Sideloads & Restrict High-Risk Services',
    defenseExplanation:
      'Only install cryptographically signed apps from verified stores, keep "Install unknown apps" disabled, and audit Accessibility and Device Admin lists regularly.',
    defenseCommand: 'harden --apps verify-signatures --block-sideload',
    defenseOutput: [
      '[defense] Package signature enforcement active; unknown installers blocked.',
      '[defense] Accessibility & Device Admin audit clean.',
    ],
    quiz: {
      prompt: 'Why do modern mobile OS platforms block sideloaded apps from immediately enabling Accessibility Services?',
      options: [
        'Accessibility Services can read screen contents and perform taps across other sensitive apps',
        'Accessibility Services double cellular data usage',
        'Sideloaded apps cannot render dark mode without Accessibility access',
      ],
      correctIndex: 0,
      explanation:
        'Because Accessibility APIs legitimately assist users by reading UI text and dispatching gestures, restricting them on sideloaded apps prevents overlay and scraping abuse.',
    },
  },
  {
    id: 'zero-trust-hardening',
    numberLabel: '12.',
    tier: 'High',
    category: 'Zero-Trust Architecture',
    title: 'Full-Stack Mobile Zero-Trust Hardening',
    durationMinutes: 10,
    owaspRef: 'NIST SP 800-207 · Zero-Trust Mobile Posture',
    targetLayer: 'hardware',
    summary:
      'Combine hardware attestation, verified boot, encrypted storage, and strict network rules into a unified defensive architecture.',
    visualDiagramType: 'enclave',
    steps: [
      {
        id: 'zt-1',
        label: 'Verify Verified Boot & Bootloader lock',
        command: 'boot-attest --verify-chain',
        explanation:
          'Ensure every stage from silicon ROM to OS kernel passes cryptographic signature verification.',
        terminalOutput: [
          '[sandbox] Bootloader state: LOCKED (dm-verity / Verified Boot GREEN)',
          '[sandbox] System partition tampering check: CLEAN',
        ],
        impactSummary: 'Locked bootloader + Verified Boot guarantee an untampered OS image.',
      },
      {
        id: 'zt-2',
        label: 'Perform Hardware Key Attestation',
        command: 'attest --challenge zero_trust_session_2026',
        explanation:
          'Verify that the device is genuine, unrooted, and up to date before granting enterprise API access.',
        terminalOutput: [
          '[sandbox] Hardware attestation certificate signed by silicon root key',
          '[sandbox] Device integrity verdict: MEETS_STRONG_INTEGRITY',
        ],
        impactSummary: 'Remote servers verify device health cryptographically before issuing tokens.',
      },
      {
        id: 'zt-3',
        label: 'Confirm Zero-Trust policy enforcement',
        command: 'posture-audit --all-layers',
        explanation:
          'Verify network, app sandbox, bridge, and OS enclave layers together.',
        terminalOutput: [
          '[sandbox] Network: TLS 1.3 + Private DNS + SPKI Pinning -> SECURED',
          '[sandbox] App & Storage: Least Privilege + Keystore -> SECURED',
          '[sandbox] OS & Bridge: Verified Boot + Current Patch + ADB Off -> SECURED',
        ],
        impactSummary: 'Defense-in-depth ensures no single flaw compromises the mobile device.',
      },
    ],
    defenseTitle: 'Maintain Continuous Zero-Trust Posture',
    defenseExplanation:
      'Pair Verified Boot and Hardware Attestation with least-privilege permissions, encrypted transport, and current patches so every layer reinforces the next.',
    defenseCommand: 'harden --posture zero-trust --verify-all',
    defenseOutput: [
      '[defense] All four security layers verified and hardened.',
      '[defense] Continuous posture baseline saved.',
    ],
    quiz: {
      prompt: 'What is the core idea of Defense-in-Depth on a mobile device?',
      options: [
        'Layering independent controls (network, app sandbox, hardware enclave) so one failure does not expose the system',
        'Relying only on a strong Wi-Fi password and skipping OS updates',
        'Turning off encryption to detect attackers faster',
      ],
      correctIndex: 0,
      explanation:
        'Defense-in-depth stacks multiple independent barriers across hardware, OS, applications, and network transport.',
    },
  },
  {
    id: 'wifi-privacy-blocking',
    numberLabel: '13.',
    tier: 'Small',
    category: 'Wireless Privacy & Blocking',
    title: 'Wi-Fi Probe Blocking & MAC Randomization',
    durationMinutes: 6,
    owaspRef: 'NIST SP 800-124 · Wireless Privacy Controls',
    targetLayer: 'network',
    summary:
      'Learn how nearby Wi-Fi trackers log real hardware MAC addresses from background probe requests—and how MAC randomization and auto-join blocking stop wireless profiling.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'wpriv-1',
        label: 'Capture passive Wi-Fi probe requests',
        command: 'wlan-probe --monitor wlan0 --probes',
        explanation:
          'Phones periodically scan for saved networks; without privacy guards, probes reveal a fixed hardware MAC and visited hotspot names.',
        terminalOutput: [
          '[sandbox] Probe frame observed: SRC=02:1A:79:44:8B:10 (Static Hardware MAC)',
          '[sandbox] Directed SSID list leaked: "Cafe_Free_Guest", "HomeRouter_5G"',
        ],
        impactSummary: 'Static MACs let mall or public beacons track device movement across locations.',
      },
      {
        id: 'wpriv-2',
        label: 'Test unverified open-SSID auto-join risk',
        command: 'wlan-autojoin --check-saved-ssids',
        explanation:
          'When auto-join is enabled for open networks, an Evil Twin broadcasting a familiar SSID triggers silent connection.',
        terminalOutput: [
          '[sandbox] Auto-join flag: TRUE for open SSID "Cafe_Free_Guest"',
          '[sandbox] Warning: Any nearby hotspot using that name can trigger automatic association.',
        ],
        impactSummary: 'Disabling auto-join on open networks blocks silent Evil-Twin hijacking.',
      },
      {
        id: 'wpriv-3',
        label: 'Verify per-SSID MAC randomization & open-Wi-Fi block',
        command: 'wlan-privacy --verify-random-mac',
        explanation:
          'Modern mobile OS builds assign a fresh cryptographic per-network MAC and block unencrypted auto-connects.',
        terminalOutput: [
          '[sandbox] Per-SSID MAC Randomization: ACTIVE (rotating virtual LAA MAC)',
          '[sandbox] Open-network auto-join: BLOCKED by policy',
        ],
        impactSummary: 'Per-network MAC randomization + auto-join blocking break passive wireless tracking.',
      },
    ],
    defenseTitle: 'Enable Per-Network MAC Randomization & Block Open Auto-Join',
    defenseExplanation:
      'Turn on randomized MAC addresses per Wi-Fi network, forget legacy open hotspots, and block automatic reconnection to unencrypted SSIDs.',
    defenseCommand: 'harden --wifi-privacy random-mac --block-open-autojoin',
    defenseOutput: [
      '[defense] Randomized per-SSID MAC enabled across all saved profiles.',
      '[defense] Automatic association to open/WEP networks blocked.',
    ],
    quiz: {
      prompt: 'Why should mobile users disable Auto-Join on public open Wi-Fi networks and use MAC randomization?',
      options: [
        'It blocks silent Evil-Twin auto-connections and prevents passive trackers from profiling the phone hardware MAC',
        'It boosts cellular 5G tower signal strength by 200%',
        'It disables TLS encryption on banking apps',
      ],
      correctIndex: 0,
      explanation:
        'Per-network MAC randomization hides your permanent hardware address while blocking open auto-join stops phones from connecting to spoofed hotspots automatically.',
    },
  },
  {
    id: 'dns-sinkhole-adblock',
    numberLabel: '14.',
    tier: 'Intermediate',
    category: 'DNS Firewall & Sinkholing',
    title: 'DNS Sinkhole, C2 Blocking & Private DoT/DoH',
    durationMinutes: 8,
    owaspRef: 'OWASP MASVS-NETWORK-1 · Egress Filtering',
    targetLayer: 'network',
    summary:
      'Use local DNS firewall sinkholing and encrypted DNS-over-TLS (DoT) to block malicious C2 domains, smishing landing hosts, and invasive SDK telemetry before connections open.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'dnsf-1',
        label: 'Inspect unblocked background SDK DNS queries',
        command: 'dns-mon --capture --iface tun0',
        explanation:
          'Before an app sends data, it resolves domain names; unfiltered DNS lets background adware and C2 endpoints resolve freely.',
        terminalOutput: [
          '[sandbox] DNS A query: telemetry-collect.example-track.test -> 198.51.100.77',
          '[sandbox] DNS A query: drop-c2.malicious-sim.test -> 203.0.113.99',
        ],
        impactSummary: 'Blocking bad domains at DNS prevents payload delivery and C2 exfiltration.',
      },
      {
        id: 'dnsf-2',
        label: 'Apply DNS Sinkhole blocklist (0.0.0.0 / NXDOMAIN)',
        command: 'dns-sinkhole --apply blocklist-mobile-c2',
        explanation:
          'A DNS sinkhole intercepts known tracker/C2 domains and returns NXDOMAIN or 0.0.0.0 so sockets fail cleanly.',
        terminalOutput: [
          '[sandbox] Sinkhole rule matched: drop-c2.malicious-sim.test -> NXDOMAIN (Blocked)',
          '[sandbox] Sinkhole rule matched: telemetry-collect.example-track.test -> 0.0.0.0 (Dropped)',
        ],
        impactSummary: 'Zero outbound TCP/UDP packets reach blocked C2 or tracking servers.',
      },
      {
        id: 'dnsf-3',
        label: 'Lock DNS transport inside DoT (TCP/853)',
        command: 'dns-privacy --verify-dot',
        explanation:
          'Combining sinkhole filtering with DNS-over-TLS prevents rogue Wi-Fi routers from tampering with DNS replies.',
        terminalOutput: [
          '[sandbox] Plaintext UDP/53 bypass blocked by local firewall policy',
          '[sandbox] Encrypted DNS-over-TLS (TCP/853) verified',
        ],
        impactSummary: 'DNS sinkholing + DoT block both malicious destinations and gateway DNS spoofing.',
      },
    ],
    defenseTitle: 'Deploy Encrypted DNS + Sinkhole Egress Filtering',
    defenseExplanation:
      'Route DNS queries through a verified Private DNS (DoT/DoH) resolver with malware/C2 blocklists and block fallback plaintext UDP/53 queries.',
    defenseCommand: 'harden --dns sinkhole-active --enforce-dot',
    defenseOutput: [
      '[defense] DNS sinkhole active: malicious C2 & tracker domains blocked.',
      '[defense] Plaintext UDP/53 fallback disabled.',
    ],
    quiz: {
      prompt: 'How does a DNS sinkhole protect a mobile device when an app tries to contact a malicious domain?',
      options: [
        'It intercepts the domain lookup and returns NXDOMAIN or 0.0.0.0 so the malicious connection never establishes',
        'It broadcasts the user Wi-Fi password to nearby routers',
        'It deletes the phone operating system kernel',
      ],
      correctIndex: 0,
      explanation:
        'A DNS sinkhole neutralizes malicious or tracking hostnames at lookup time, stopping outbound connections before data can leave the device.',
    },
  },
  {
    id: 'wpa3-pmf-deauth-blocking',
    numberLabel: '15.',
    tier: 'Elevated',
    category: 'Wi-Fi Management Frame Defense',
    title: 'WPA3 SAE, 802.11w PMF & Deauth Blocking',
    durationMinutes: 9,
    owaspRef: 'IEEE 802.11w / WPA3-Personal & Enterprise',
    targetLayer: 'network',
    summary:
      'Understand why legacy WPA2 networks were vulnerable to forged deauthentication floods—and how IEEE 802.11w Protected Management Frames (PMF) and WPA3 SAE block deauth attacks.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'pmf-1',
        label: 'Simulate legacy unauthenticated deauth frame check',
        command: 'wlan-audit --check-pmf --bssid 00:11:22:33:44:55',
        explanation:
          'On legacy Wi-Fi without 802.11w PMF, management frames (deauth/disassociate) carry zero cryptographic integrity checks.',
        terminalOutput: [
          '[sandbox] AP Security: WPA2-PSK (PMF Disabled / Optional)',
          '[sandbox] Risk: Spoofed deauth frames can force clients off-network toward an Evil Twin.',
        ],
        impactSummary: 'Missing PMF leaves Wi-Fi associations vulnerable to forged disconnect floods.',
      },
      {
        id: 'pmf-2',
        label: 'Verify WPA3 SAE (Dragonfly) handshake resilience',
        command: 'wlan-audit --check-sae-handshake',
        explanation:
          'WPA3 replaces vulnerable 4-way PSK captures with Simultaneous Authentication of Equals (SAE), stopping offline password guessing.',
        terminalOutput: [
          '[sandbox] Key Exchange: WPA3-SAE (Forward-Secret Dragonfly)',
          '[sandbox] Offline dictionary attack resistance: VERIFIED',
        ],
        impactSummary: 'WPA3 SAE prevents offline brute-forcing of captured Wi-Fi handshakes.',
      },
      {
        id: 'pmf-3',
        label: 'Enforce mandatory 802.11w PMF to drop spoofed deauths',
        command: 'wlan-defense --enforce-pmf --drop-forged-mgmt',
        explanation:
          'With 802.11w PMF required, every deauth/disassociate frame is authenticated via BIP/AES-CMAC; spoofed frames are silently dropped.',
        terminalOutput: [
          '[sandbox] Forged deauth frame received -> Invalid MIC -> DROPPED',
          '[sandbox] 802.11w PMF Mandatory: Deauth flood neutralized cleanly',
        ],
        impactSummary: '802.11w PMF cryptographically blocks forged Wi-Fi deauthentication attacks.',
      },
    ],
    defenseTitle: 'Enforce WPA3-SAE with Mandatory 802.11w PMF',
    defenseExplanation:
      'Configure Wi-Fi profiles and access points to require WPA3-SAE and mandatory IEEE 802.11w Protected Management Frames, rejecting downgrade to unauthenticated WPA2.',
    defenseCommand: 'harden --wifi wpa3-sae --pmf mandatory',
    defenseOutput: [
      '[defense] WPA3-SAE + Mandatory 802.11w PMF enforced.',
      '[defense] Forged management/deauth frames blocked.',
    ],
    quiz: {
      prompt: 'Which wireless security standard cryptographically blocks forged Wi-Fi deauthentication frames?',
      options: [
        'IEEE 802.11w Protected Management Frames (PMF), mandatory in WPA3',
        'Enabling WEP 64-bit shared keys',
        'Hiding the Wi-Fi SSID broadcast name only',
      ],
      correctIndex: 0,
      explanation:
        'IEEE 802.11w PMF signs and protects management frames (like deauth and disassociate), so devices reject forged disconnect packets.',
    },
  },
  {
    id: 'wids-nac-zero-trust-wifi',
    numberLabel: '16.',
    tier: 'High',
    category: 'Enterprise Wireless Containment',
    title: 'WIDS Rogue-AP Blocking, 802.1X NAC & ZTNA',
    durationMinutes: 10,
    owaspRef: 'NIST SP 800-153 · Enterprise WLAN & ZTNA',
    targetLayer: 'network',
    summary:
      'Combine Wireless Intrusion Detection (WIDS), 802.1X EAP-TLS Network Access Control (NAC), and Zero-Trust Network Access (ZTNA) to detect rogue APs and quarantine untrusted peers.',
    visualDiagramType: 'enclave',
    steps: [
      {
        id: 'wids-1',
        label: 'Detect rogue Evil-Twin BSSID via WIDS sensor',
        command: 'wids --scan-spectrum --subnet 10.0.42.0/24',
        explanation:
          'WIDS compares authorized enterprise AP BSSIDs and radio fingerprints to catch unauthorized hotspots impersonating corporate SSIDs.',
        terminalOutput: [
          '[sandbox] WIDS Alert: Unauthorized BSSID DE:AD:BE:EF:42:99 broadcasting "Corp_Secure"',
          '[sandbox] RF Anomaly: Signal origin outside registered controller inventory',
        ],
        impactSummary: 'Continuous WIDS monitoring spots rogue access points before users associate.',
      },
      {
        id: 'wids-2',
        label: 'Enforce 802.1X EAP-TLS + NAC quarantine',
        command: 'nac --verify-eap-tls --quarantine-untrusted',
        explanation:
          'Instead of shared Wi-Fi passwords, 802.1X EAP-TLS requires device certificates backed by hardware attestation; untrusted hosts stay blocked on a quarantine VLAN.',
        terminalOutput: [
          '[sandbox] EAP-TLS mutual certificate check enforced',
          '[sandbox] Unattested MAC blocked by NAC -> Assigned to isolated quarantine VLAN',
        ],
        impactSummary: 'NAC + EAP-TLS block unauthorized devices from reaching internal subnet peers.',
      },
      {
        id: 'wids-3',
        label: 'Apply Zero-Trust Network Access (ZTNA) micro-segmentation',
        command: 'ztna --enforce-per-app-tunnel',
        explanation:
          'Even after Wi-Fi authentication, ZTNA isolates client-to-client lateral traffic (preventing ADB/port-5555 scans across peers).',
        terminalOutput: [
          '[sandbox] AP Client Isolation (Peer-to-Peer Block): ENABLED',
          '[sandbox] Per-app ZTNA micro-tunnel verified with device health posture',
        ],
        impactSummary: 'Client isolation + ZTNA eliminate lateral Wi-Fi attacks between phones.',
      },
    ],
    defenseTitle: 'Activate WIDS Containment, 802.1X EAP-TLS & Client Isolation',
    defenseExplanation:
      'Pair WIDS rogue-AP detection with 802.1X EAP-TLS certificate auth, AP peer-to-peer client isolation, and ZTNA posture checks.',
    defenseCommand: 'harden --wids block-rogue --nac eap-tls --client-isolation',
    defenseOutput: [
      '[defense] WIDS rogue-AP containment & NAC quarantine active.',
      '[defense] Peer-to-peer lateral Wi-Fi scanning blocked.',
    ],
    quiz: {
      prompt: 'How do AP Client Isolation and 802.1X NAC stop lateral attacks on a shared enterprise Wi-Fi network?',
      options: [
        'NAC blocks uncertified devices via EAP-TLS certificates while Client Isolation prevents connected phones from scanning each other',
        'They broadcast all internal traffic over unencrypted HTTP port 80',
        'They allow any guest phone to open ADB port 5555 across the subnet',
      ],
      correctIndex: 0,
      explanation:
        'EAP-TLS NAC keeps unauthorized hosts off the trusted VLAN, and AP client isolation blocks peer-to-peer lateral probing.',
    },
  },
  {
    id: 'wifi-deauth-rogue-ap-sim',
    numberLabel: '17.',
    tier: 'Elevated',
    category: 'Interactive Wireless Attack & Defense',
    title: 'Wi-Fi Deauth Flood & Rogue AP Simulation',
    durationMinutes: 10,
    owaspRef: 'IEEE 802.11w / WIDS Evil-Twin Containment',
    targetLayer: 'network',
    summary:
      'Practice launching and defeating a live simulated 802.11 deauthentication flood paired with a high-signal Evil-Twin rogue access point using Protected Management Frames and WIDS containment.',
    visualDiagramType: 'network',
    steps: [
      {
        id: 'wsim-1',
        label: 'Inspect target WLAN management frame policy',
        command: 'wlan-sim --inspect --ssid Corp_Vanguard_5G',
        explanation:
          'Determine whether the active wireless profile allows legacy unauthenticated WPA2 management frames or mandates 802.11w PMF.',
        terminalOutput: [
          '[sandbox] Target SSID: Corp_Vanguard_5G (00:25:9C:11:40:A2 · -48 dBm)',
          '[sandbox] Baseline Finding: Legacy WPA2 mode leaves Reason=7 Deauth frames unsigned.',
        ],
        impactSummary: 'Unsigned management frames allow attackers to force station disassociation.',
      },
      {
        id: 'wsim-2',
        label: 'Simulate Reason=7 Deauth flood + Rogue AP takeover',
        command: 'wlan-sim --deauth-burst 64 --evil-twin DE:AD:BE:EF:42:99',
        explanation:
          'Observe how kicking a handset off a legacy AP while broadcasting a stronger (-34 dBm) Evil Twin triggers automatic rogue association.',
        terminalOutput: [
          '[sandbox] Sent 64 forged 802.11 Deauth frames (Reason=7 Class 3)',
          '[sandbox] Handset roamed onto rogue BSSID DE:AD:BE:EF:42:99 (-34 dBm)',
        ],
        impactSummary: 'Deauth + Evil-Twin chaining enables silent captive portal phishing and MitM.',
      },
      {
        id: 'wsim-3',
        label: 'Enforce 802.11w PMF + WIDS rogue-BSSID block',
        command: 'wlan-sim --enforce-pmf --enable-wids-contain',
        explanation:
          'Activate cryptographic management frame verification and WIDS BSSID containment, then re-test the flood in the interactive RF simulator.',
        terminalOutput: [
          '[sandbox] 802.11w PMF AES-CMAC check: Forged deauth frames DROPPED',
          '[sandbox] WIDS Containment: Rogue BSSID DE:AD:BE:EF:42:99 quarantined cleanly',
        ],
        impactSummary: 'PMF drops forged deauth frames while WIDS isolates lookalike Evil Twins.',
      },
    ],
    defenseTitle: 'Block Deauth Hijacks with 802.11w PMF, WIDS & Auto-Join Restrictions',
    defenseExplanation:
      'Enforce WPA3-SAE with mandatory 802.11w PMF so clients verify management frame MICs, pair with WIDS rogue-BSSID quarantine, and block auto-join on open networks.',
    defenseCommand: 'harden --wlan pmf-mandatory --wids-contain --block-open-autojoin',
    defenseOutput: [
      '[defense] 802.11w PMF mandatory: forged deauth bursts dropped.',
      '[defense] WIDS rogue-AP quarantine & open-AP auto-join block verified.',
    ],
    quiz: {
      prompt: 'When an attacker launches an 802.11 deauth flood while broadcasting an Evil-Twin AP, what stops the hijack cleanly?',
      options: [
        'Mandatory 802.11w PMF to drop forged deauth frames combined with WIDS containment and disabled open-AP auto-join',
        'Turning off screen rotation lock and increasing display brightness',
        'Allowing automatic connection to whichever public SSID has the strongest signal',
      ],
      correctIndex: 0,
      explanation:
        '802.11w PMF rejects unsigned deauth bursts before disconnect happens, and WIDS + disabled auto-join prevent roaming onto spoofed hotspots.',
    },
  },
];

export const DEFENSE_REFERENCES: DefenseReference[] = [
  {
    id: 'owasp-mobile-top-10',
    title: 'OWASP Mobile Top 10 (2024)',
    organization: 'OWASP Foundation',
    scope: 'Application & API Risks',
    summary:
      'Industry-standard taxonomy covering improper credential usage, inadequate supply chain security, insecure authentication, insufficient input/output validation, and insecure communication.',
    keyTakeaways: [
      'Never embed static API secrets or hardcode encryption keys inside client binaries.',
      'Validate every deep link, intent parameter, and server response before acting.',
      'Enforce TLS 1.3 and eliminate cleartext HTTP traffic flags in release manifests.',
    ],
    relatedModuleId: 'cleartext-local-storage',
  },
  {
    id: 'owasp-masvs',
    title: 'OWASP MASVS v2.1 Verification Standard',
    organization: 'OWASP Mobile Security Project',
    scope: 'Storage, Crypto, Auth, Network, Platform',
    summary:
      'Comprehensive verification baseline for auditing mobile app security across data storage, cryptography, authentication, network communication, and platform interaction.',
    keyTakeaways: [
      'Store sensitive tokens solely inside hardware-backed Keystore or Keychain containers.',
      'Verify HTTPS App Links / Universal Links instead of trusting unauthenticated custom URI schemes.',
      'Disable debuggable flags and verbose logging prior to production release.',
    ],
    relatedModuleId: 'deep-link-hijacking',
  },
  {
    id: 'nist-sp-800-124',
    title: 'NIST SP 800-124 Rev. 2 Mobile Device Guidelines',
    organization: 'National Institute of Standards and Technology',
    scope: 'Enterprise & Personal Device Hardening',
    summary:
      'Practical lifecycle framework for securing mobile operating systems, patch windows, lockscreen policies, wireless interfaces, and enterprise zero-trust access.',
    keyTakeaways: [
      'Keep devices within active OS security patch windows and enforce Verified Boot.',
      'Redact sensitive notifications from lockscreens and enforce strong passcodes with hardware backoff.',
      'Disable developer debugging bridges and automatic connection to open Wi-Fi hotspots.',
    ],
    relatedModuleId: 'outdated-cve-patch',
  },
  {
    id: 'mitre-attack-mobile',
    title: 'MITRE ATT&CK for Mobile Matrix',
    organization: 'MITRE Corporation',
    scope: 'Adversarial Tactics & Defensive Mitigations',
    summary:
      'Structured knowledge base of mobile threat tactics—Initial Access via phishing/sideloading, Credential Access, Collection via over-privileged permissions, and Network Interception.',
    keyTakeaways: [
      'Audit Accessibility Service and Device Administrator grants to block screen-scraping abuse.',
      'Use phishing-resistant FIDO2/Passkeys to neutralize SMS lookalike domain traps.',
      'Monitor wireless network anomalies and enforce Private DNS (DNS-over-TLS).',
    ],
    relatedModuleId: 'sideload-binary-escalation',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'term-tls',
    term: 'TLS 1.3 & Transport Encryption',
    tier: 'Small',
    layer: 'network',
    basicDefinition:
      'Scrambles traffic between a phone and a website so nearby Wi-Fi observers cannot read passwords or messages.',
    technicalDetail:
      'Negotiates forward-secret ephemeral keys (ECDHE) and authenticated AEAD ciphers (AES-GCM / ChaCha20-Poly1305) before any HTTP bytes travel.',
    defenseMitigation:
      'Enforce HTTPS everywhere, block cleartextTraffic in app configs, and route untrusted Wi-Fi through an encrypted VPN.',
  },
  {
    id: 'term-smishing',
    term: 'Smishing & Subdomain Spoofing',
    tier: 'Small',
    layer: 'auth',
    basicDefinition:
      'Fake text messages pretending to be banks or couriers that put familiar words before an unfamiliar domain name.',
    technicalDetail:
      'Attackers register disposable lookalike domains (e.g. verify-portal.test) and prepend decoy labels like bank-secure.verify-portal.test.',
    defenseMitigation:
      'Read the root domain immediately before the first slash, disable automatic SMS previews, and use FIDO2 Passkeys bound to exact origins.',
  },
  {
    id: 'term-least-privilege',
    term: 'Principle of Least Privilege',
    tier: 'Intermediate',
    layer: 'app',
    basicDefinition:
      'Only giving an app access to the camera, mic, or contacts if the app genuinely needs them to function.',
    technicalDetail:
      'Limits the blast radius of compromised third-party SDKs by denying runtime permissions (ACCESS_FINE_LOCATION, READ_CONTACTS, RECORD_AUDIO) outside foreground use.',
    defenseMitigation:
      'Audit permission settings quarterly, grant "While using the app" only, and enable OS auto-revoke for unused packages.',
  },
  {
    id: 'term-keystore',
    term: 'Hardware Keystore & Keychain',
    tier: 'Intermediate',
    layer: 'storage',
    basicDefinition:
      'A locked digital safe inside the phone chip that protects login tokens even if someone copies app files.',
    technicalDetail:
      'Generates non-exportable cryptographic keys inside the Trusted Execution Environment (TEE) or Secure Enclave to wrap tokens via AES-256-GCM.',
    defenseMitigation:
      'Never store refresh tokens in plaintext XML/plist files and exclude secret stores from unencrypted backups.',
  },
  {
    id: 'term-spki-pinning',
    term: 'SPKI Certificate Pinning',
    tier: 'Elevated',
    layer: 'network',
    basicDefinition:
      'Teaches a banking or corporate app to accept only its own server public key, rejecting fake proxy certificates.',
    technicalDetail:
      'Compares the SHA-256 hash of the server SubjectPublicKeyInfo (SPKI) against primary and backup hashes embedded in the app binary.',
    defenseMitigation:
      'Configure primary + backup SPKI pins and disable user-added CA certificates in release builds.',
  },
  {
    id: 'term-adb',
    term: 'ADB (Debug Bridge) Exposure',
    tier: 'Elevated',
    layer: 'bridge',
    basicDefinition:
      'A developer remote-control tool that must stay turned off during normal daily phone use.',
    technicalDetail:
      'When Wireless Debugging listens on TCP port 5555 without strict host RSA authorization, peers on the same LAN can enumerate packages and run shell commands.',
    defenseMitigation:
      'Disable USB and Wireless Debugging when not developing, and clear authorized host RSA fingerprints.',
  },
  {
    id: 'term-cve-mte',
    term: 'CVE Patching & Memory Tagging (MTE)',
    tier: 'High',
    layer: 'os',
    basicDefinition:
      'Security updates fix known bugs in how the phone opens media files, Wi-Fi signals, or messages.',
    technicalDetail:
      'Modern kernels combine timely signed OTA bulletins with ASLR, PAC, and ARM Memory Tagging Extensions (MTE) to detect out-of-bounds memory corruption.',
    defenseMitigation:
      'Keep devices within active vendor security support windows and apply signed OTA patches promptly.',
  },
  {
    id: 'term-attestation',
    term: 'Verified Boot & Hardware Key Attestation',
    tier: 'High',
    layer: 'hardware',
    basicDefinition:
      'A startup security check proving the phone software has not been tampered with since leaving the factory.',
    technicalDetail:
      'dm-verity cryptographically verifies system partitions at boot, while silicon-rooted attestation certificates prove device integrity to enterprise servers.',
    defenseMitigation:
      'Keep bootloaders locked and require strong integrity attestation before issuing high-privilege session tokens.',
  },
  {
    id: 'term-pmf-wpa3',
    term: 'WPA3-SAE & 802.11w PMF (Deauth Blocking)',
    tier: 'Elevated',
    layer: 'network',
    basicDefinition:
      'Modern Wi-Fi protection that blocks attackers from kicking your phone off a router or guessing your Wi-Fi password offline.',
    technicalDetail:
      'WPA3 uses forward-secret Simultaneous Authentication of Equals (SAE), while IEEE 802.11w Protected Management Frames sign deauth/disassociate packets with AES-CMAC/BIP.',
    defenseMitigation:
      'Require WPA3-SAE and mandatory 802.11w PMF on routers and mobile enterprise Wi-Fi profiles.',
  },
  {
    id: 'term-dns-sinkhole',
    term: 'DNS Sinkhole & Encrypted DoT/DoH',
    tier: 'Intermediate',
    layer: 'network',
    basicDefinition:
      'A smart phonebook blocker that refuses to look up known scam, tracker, or hacker control domains.',
    technicalDetail:
      'Inspects DNS lookups locally or at an encrypted DoT (TCP/853) / DoH resolver, returning NXDOMAIN or 0.0.0.0 for C2 and tracking hostnames.',
    defenseMitigation:
      'Enable Private DNS (DoT) with threat-intelligence filtering and block unencrypted UDP/53 bypass.',
  },
  {
    id: 'term-mac-randomization',
    term: 'MAC Randomization & Open-AP Blocking',
    tier: 'Small',
    layer: 'network',
    basicDefinition:
      'Gives your phone a temporary nickname on each Wi-Fi network so stores and beacons cannot follow your real device ID.',
    technicalDetail:
      'Substitutes a locally administered randomized MAC per SSID and suppresses directed probe requests and automatic joins to unencrypted open networks.',
    defenseMitigation:
      'Keep per-network randomized MACs enabled and disable Auto-Join on public hotspots.',
  },
  {
    id: 'term-wids-nac',
    term: 'WIDS Rogue-AP Blocking & 802.1X NAC',
    tier: 'High',
    layer: 'network',
    basicDefinition:
      'Security guards for corporate Wi-Fi that spot fake hotspots, check device ID certificates, and stop phones from probing neighbors.',
    technicalDetail:
      'WIDS monitors RF spectrum for unauthorized Evil-Twin BSSIDs while 802.1X EAP-TLS NAC and AP Client Isolation enforce certificate identity and peer-to-peer blocking.',
    defenseMitigation:
      'Deploy 802.1X EAP-TLS with hardware-attested certificates, WIDS alerting, and AP client isolation.',
  },
];


