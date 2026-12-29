import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  Flag,
  FolderPlus,
  HelpCircle,
  Lock,
  Radio,
  ScanSearch,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Swords,
  Terminal,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { WorkspaceMode } from '../types/lab';

interface PerspectiveNotesGuideProps {
  perspective: WorkspaceMode;
  onNavigateToPerspective?: (mode: WorkspaceMode) => void;
}

interface PerspectiveDetail {
  title: string;
  subtitle: string;
  badgeLabel: string;
  icon: typeof Shield;
  purpose: string;
  attackerPerspective: string[];
  defenderPerspective: string[];
  standards: { code: string; label: string }[];
  keyTips: string[];
}

const PERSPECTIVE_DATA: Record<WorkspaceMode, PerspectiveDetail> = {
  academy: {
    title: 'Learning Path Perspective',
    subtitle: 'Progressive 4-Level Curriculum & Gamified Cybersecurity Mastery',
    badgeLabel: 'Curriculum & Hands-on Labs',
    icon: ShieldCheck,
    purpose:
      'The Learning Path guides students and practitioners from foundational mobile concepts (Wi-Fi eavesdropping, lockscreen previews, smishing) through intermediate audits (manifest permissions, cleartext storage) up to elevated and high-tier defensive architectures (certificate pinning, Frida hooking evasion, ARM TrustZone, and Zero-Trust device compliance).',
    attackerPerspective: [
      'Reconnaissance: Attackers look for the path of least resistance—unencrypted Wi-Fi broadcasts, exported Android activities, or world-readable storage.',
      'Privilege Escalation: Minor misconfigurations (e.g. android:allowBackup="true") are leveraged to extract local tokens and pivot to cloud APIs.',
      'Runtime Tampering: If static code is locked down, adversaries use dynamic instrumentation (Frida, Xposed) to hook authentication checks in memory.',
    ],
    defenderPerspective: [
      'Layered Defense-in-Depth: Never rely on a single defensive gate; secure each of the 7 layers (Network, Storage, App, Auth, Bridge, OS, Hardware).',
      'Continuous Verification: Implement automated manifest checking, strict network security configurations (NSC), and hardware-backed key storage.',
      'Active Attestation: Validate device integrity via Google Play Integrity API or Apple App Attest before granting access to sensitive data.',
    ],
    standards: [
      { code: 'OWASP MASVS-AUTH', label: 'Authentication & Session Architecture' },
      { code: 'OWASP MASVS-NETWORK', label: 'Network & Transport Security' },
      { code: 'NIST SP 800-163', label: 'Vetting the Security of Mobile Applications' },
    ],
    keyTips: [
      'Complete each level capstone challenge to earn bonus XP and test your diagnostic skills under simulated pressure.',
      'Click "Study Wi-Fi Modules" or "Test in Sandbox" links to cross-reference concepts with live simulations.',
      'Review quiz explanations carefully; each quiz reinforces real-world defensive rationale.',
    ],
  },
  library: {
    title: 'Cyber Library & Sources Perspective',
    subtitle: 'Comprehensive Reference: MITRE ATT&CK Mobile, OWASP MASVS, Wi-Fi Breakdown & Frida Bank',
    badgeLabel: 'Authentic Threat Intelligence & Reference',
    icon: BookOpen,
    purpose:
      'The Cyber Library is your authoritative technical reference hub. It translates theoretical security frameworks into practical implementation code, providing annotated MITRE ATT&CK Mobile techniques, OWASP MASVS risk remediations, 802.11 wireless deauthentication and jamming mechanics, and ready-to-run Frida hooking scripts.',
    attackerPerspective: [
      'Framework Alignment: Professional adversaries and penetration testers map target attack surfaces directly to MITRE ATT&CK Mobile matrix techniques.',
      'Protocol Exploitation: Attackers analyze 802.11 management frames and ART runtime internals to exploit unauthenticated state transitions.',
      'Dynamic Instrumentation: Modern adversaries use Frida scripts to bypass client-side certificate pinning and inspect plaintext banking requests.',
    ],
    defenderPerspective: [
      'Threat Mapping: Map detected security incidents to standard MITRE technique IDs (e.g., T1400 for deauthentication, T1613 for dynamic instrumentation).',
      'Defensive Code Patterns: Replace vulnerable patterns (e.g. TrustAllManager, ECB ciphers) with verified secure code snippets from OWASP MASVS.',
      'Hardware-Enforced Guarantees: Utilize 802.11w Protected Management Frames (PMF) and StrongBox/Secure Enclave hardware keystores.',
    ],
    standards: [
      { code: 'MITRE ATT&CK Mobile v14', label: 'Adversary Tactics, Techniques & Common Knowledge' },
      { code: 'OWASP Mobile Top 10 (2024)', label: 'Top Mobile Vulnerability Risks' },
      { code: 'IEEE 802.11w-2009', label: 'Protected Management Frames Specification' },
    ],
    keyTips: [
      'Use the copy buttons on Frida scripts and terminal commands to test them directly in your assessment environments.',
      'Use the search filter to instantly find techniques related to specific keywords like "pinning", "deauth", or "keystore".',
      'Launch the Wi-Fi Breakdown Lab directly from the wireless tab to experience live deauth frame mitigation.',
    ],
  },
  scanner: {
    title: 'Vulnerability Scanner Perspective',
    subtitle: 'Automated 4-Stage Flaw Discovery, Risk Scoring & Remediation Reports',
    badgeLabel: 'Automated Vulnerability Assessment',
    icon: ScanSearch,
    purpose:
      'The Vulnerability Scanner performs systematic security auditing across 4 inspection stages: Device Fingerprint & OS Baseline, Network & Transport Encryption, Application Manifest & Storage Exposure, and Risk Correlation with CVSS Scoring. It generates actionable remediation checklists and exportable security reports.',
    attackerPerspective: [
      'Automated Port & Surface Scans: Attackers run nmap and custom ADB probes to identify open debug ports (5555/TCP) and outdated patch baselines.',
      'Permission Harvesting: Attackers parse AndroidManifest.xml and iOS Info.plist files looking for over-privileged permission combinations.',
      'Cleartext Traps: Discovering unencrypted backup permissions or usesCleartextTraffic="true" gives attackers direct avenues for data theft.',
    ],
    defenderPerspective: [
      'Automated CI/CD Integration: Run static and dynamic manifest checks before releasing mobile builds to app stores.',
      'Prioritized Remediation: Focus remediation efforts on Critical and High severity findings that allow remote or unauthenticated exploitation.',
      'Verified Hardening: Re-scan devices after applying fixes to confirm that remediation steps successfully mitigated the identified flaws.',
    ],
    standards: [
      { code: 'CVSS v3.1', label: 'Common Vulnerability Scoring System' },
      { code: 'CIS Android Benchmark', label: 'Center for Internet Security Mobile Hardening' },
      { code: 'OWASP MASVS-STORAGE', label: 'Data Storage & Privacy Requirements' },
    ],
    keyTips: [
      'Switch between Quick, Standard, and Deep scan depths to understand the trade-offs between scan velocity and diagnostic thoroughness.',
      'Click "Remediate" on findings to apply real-time fixes and watch the device security score update.',
      'Export the audit report as JSON to document compliance and historical device posture.',
    ],
  },
  toolkit: {
    title: 'Cyber Toolkit Perspective',
    subtitle: '11 Local Diagnostic Labs: Packets, Wi-Fi Shield, Crypto, Frida, HSM & Jamming Simulator',
    badgeLabel: 'Interactive Engineering Diagnostics',
    icon: Wrench,
    purpose:
      'The Cyber Toolkit provides 11 interactive diagnostic labs running 100% locally in your browser with zero external APIs: Packet Dissector, Wi-Fi Shield & Wireless Blocking, URL Forensics, Manifest Auditor, Web Crypto & Passcode Entropy, Code Secret Auditor, JWT Tamper Lab, HSM Key Inspector, Frida Hooking Lab, Wi-Fi Timed Jamming, and Threat Intel CVE Feed.',
    attackerPerspective: [
      'Packet Sniffing: Intercepting cleartext HTTP or unencrypted DNS requests allows attackers to hijack sessions and inject malicious redirects.',
      'Token Tampering: Attackers modify JWT claims (e.g. changing role to "admin" or setting alg to "none") to bypass server-side authorization.',
      'RF Disruption: Transmitting continuous carrier wave noise or forged deauth frames disconnects clients and forces them onto rogue APs.',
    ],
    defenderPerspective: [
      'Web Crypto Verification: Use browser SubtleCrypto to inspect true random nonces, SHA-256 hashes, and AES-256-GCM authenticated ciphertexts.',
      'Cryptographic Keystore Isolation: Rely on StrongBox Hardware Security Modules (HSMs) and Secure Enclaves that resist kernel-level extraction.',
      'Wireless Defense Hardening: Activate 802.11w PMF, MAC address randomization, and DNS sinkholing to block unauthenticated network attacks.',
    ],
    standards: [
      { code: 'W3C Web Cryptography API', label: 'SubtleCrypto Standard' },
      { code: 'RFC 7519', label: 'JSON Web Token (JWT) Architecture' },
      { code: 'FIPS 140-3', label: 'Security Requirements for Cryptographic Modules' },
    ],
    keyTips: [
      'Use the Wi-Fi Timed Jamming lab to simulate temporary wireless breakdowns with safety countdown recovery timers.',
      'Inspect the HSM Key Inspector to understand how hardware attestation certificate chains verify silicon-level key generation.',
      'Test different passcode samples in the Entropy Lab to see the difference between unthrottled offline cracking and hardware-enforced throttling.',
    ],
  },
  sandbox: {
    title: 'Hacker Sandbox Perspective',
    subtitle: 'Multi-Step Attack Playbooks & Virtual Handset Terminal Shell',
    badgeLabel: 'Adversary Emulation & Shell Environment',
    icon: Terminal,
    purpose:
      'The Hacker Sandbox simulates an authentic mobile security assessment environment on subnet 10.0.42.0/24. It combines multi-step attack chain playbooks with an interactive terminal shell supporting 7-layer peer probing, Frida method hooking, WPA3-PMF auditing, and rogue AP blocking.',
    attackerPerspective: [
      'Chained Attack Vectors: High-impact exploits are rarely single bugs—they combine network snooping, intent redirection, and file permission flaws.',
      'Interactive Shell Probing: Attackers use command-line utilities (nmap, frida-cli, aircrack-ng) to query device state and probe listening sockets.',
      'Bypassing Defenses: When an attack step fails, attackers adjust parameters or switch techniques to find an unhardened vector.',
    ],
    defenderPerspective: [
      'Real-Time Defense Toggling: Toggle virtual device defenses in the stage panel and observe how terminal commands fail with explicit errors.',
      'Host Quarantine & Port Isolation: Close unnecessary listening sockets (ADB over TCP 5555) and disable cleartext traffic permissions.',
      'Interactive Telemetry: Review command history to build threat hunt hypotheses and detect suspicious command sequences.',
    ],
    standards: [
      { code: 'MITRE D3FEND', label: 'Defensive Cybersecurity Knowledge Graph' },
      { code: 'Android SELinux Policies', label: 'Mandatory Access Control for Mobile OS' },
      { code: 'POSIX Shell Security', label: 'Secure Terminal & Process Execution' },
    ],
    keyTips: [
      'Execute multi-step attack playbooks step-by-step to see how both the attacker terminal and defender logs react in real time.',
      'Type "help" in the terminal to view all available commands, including audit --pmf and block --rogue-ap.',
      'Switch target devices in the stage selector to practice auditing different operating system baselines.',
    ],
  },
  soc: {
    title: 'Blue-Team SOC Center Perspective',
    subtitle: 'Live Device Telemetry, Host Network Isolation & Artifact Quarantine',
    badgeLabel: 'Security Operations & Incident Response',
    icon: ShieldAlert,
    purpose:
      'The Blue-Team SOC Center puts you in the chair of a security operations analyst monitoring mobile fleet telemetry. You detect active wireless and malware intrusions, isolate compromised handsets from the network, quarantine suspicious APK packages, and reconstruct end-to-end incident timelines.',
    attackerPerspective: [
      'Low and Slow Evasion: Attackers throttle exfiltration and masquerade malicious traffic as legitimate background telemetry to evade SOC detection.',
      'Persistence Artifacts: Dropping hidden services in /data/local/tmp or registering boot-completed broadcast receivers guarantees survival across reboots.',
      'Subnet Pivoting: Once a single mobile host is compromised on local Wi-Fi, attackers attempt ARP spoofing and peer reconnaissance.',
    ],
    defenderPerspective: [
      'Rapid Containment: One-click network isolation severs the attacker C2 connection while preserving device memory for digital forensics.',
      'Artifact Quarantine: Quarantining suspicious binaries stops background payload execution and prevents lateral malware propagation.',
      'Incident Timeline Correlation: Correlating SIEM logs across network, application, and OS layers reveals the full kill chain chronology.',
    ],
    standards: [
      { code: 'NIST SP 800-61 Rev. 2', label: 'Computer Security Incident Handling Guide' },
      { code: 'SANS Incident Response', label: 'Identification, Containment, Eradication & Recovery' },
      { code: 'ISO/IEC 27035', label: 'Information Security Incident Management' },
    ],
    keyTips: [
      'Monitor the Incident Severity badges to prioritize response actions on Critical hosts first.',
      'Isolate a host and quarantine its malicious package to see immediate threat resolution in the SOC timeline.',
      'Track your Mean Time to Remediate (MTTR) as you work through active fleet alerts.',
    ],
  },
  ctf: {
    title: 'Ethical Hacking CTF Arena Perspective',
    subtitle: 'Red vs. Blue Capture-the-Flag Missions & Competitive Leaderboard',
    badgeLabel: 'Hands-on Ethical Hacking Missions',
    icon: Flag,
    purpose:
      'The CTF Arena tests your practical ethical hacking and digital forensics capabilities through structured challenge missions (CTF-01 through CTF-07 and custom missions). Operators inspect evidence, decode payloads, extract flags (FLAG{...}), and compete on the local leaderboard.',
    attackerPerspective: [
      'Flag Extraction Techniques: Inspecting raw hex bytes, base64 payloads, encrypted tokens, and memory dumps to locate secret flag strings.',
      'Reverse Engineering: Decompiling bytecode and analyzing crypto logic to discover hardcoded decryption keys or bypass logic.',
      'Constraint Optimization: Solving challenges with minimal hints maximizes awarded XP points on the CTF scoreboard.',
    ],
    defenderPerspective: [
      'Understanding Exploitation: Experiencing attacks from the adversarial viewpoint is the most effective way to design impregnable defenses.',
      'Secure Architecture: Recognizing why each flag was exploitable (e.g. lack of encryption, weak secret key) informs secure system design.',
      'Audit Trail Verification: Verifying that attack attempts generate detectable audit trails in system logs.',
    ],
    standards: [
      { code: 'DEF CON CTF Standards', label: 'Capture the Flag Competition Guidelines' },
      { code: 'OWASP CrackMe', label: 'Mobile Reverse Engineering Benchmarks' },
      { code: 'NICE Cybersecurity Workforce', label: 'Work Role: Cyber Defense Forensics Analyst' },
    ],
    keyTips: [
      'Customize your Operator Callsign to personalize your ranking on the live CTF Leaderboard.',
      'Unlock hints progressively if you get stuck; each hint costs a small XP deduction to simulate real-world assessment trade-offs.',
      'Create and solve your own custom CTF challenges in Scenario Studio to challenge peers.',
    ],
  },
  wargame: {
    title: 'Purple-Team War Games Perspective',
    subtitle: 'Adversary Emulation State Machine vs. Blue-Team 7-Layer Defenses',
    badgeLabel: 'Collaborative Red + Blue War Gaming',
    icon: Swords,
    purpose:
      'Purple-Team War Games simulate dynamic adversary campaigns where an autonomous Red-Team state machine attempts multi-phase intrusions (Phishing -> Sniffing -> Privilege Escalation -> C2 Exfiltration) against your configurable Blue-Team 7-layer defense matrix.',
    attackerPerspective: [
      'Adaptive Attack Paths: If the defender enables TLS 1.3 to block network sniffing, the adversary pivots to local storage extraction or IPC exploitation.',
      'Multi-Stage Escalation: Adversaries methodically progress through reconnaissance, weaponization, delivery, exploitation, and exfiltration.',
      'Finding the Weakest Link: A single unhardened layer (e.g. cleartext backup enabled) is sufficient to achieve objective completion.',
    ],
    defenderPerspective: [
      'Collaborative Purple-Teaming: Security teams test defensive controls against specific adversary techniques in real time rather than in silos.',
      'Redundant Defense Layers: Configure overlapping protections so that even if an initial layer fails, secondary controls halt the attack.',
      'State-Machine Durability: Observe how enabling key defenses (e.g. WPA3-PMF, Hardware Keystore, Strict CSP) forces adversary state rollback.',
    ],
    standards: [
      { code: 'PTEF', label: 'Purple Team Exercise Framework' },
      { code: 'MITRE ATT&CK & D3FEND', label: 'Adversary Tactics vs. Defensive Countermeasures' },
      { code: 'Lockheed Martin Cyber Kill Chain', label: 'Multi-Phase Attack Progression Model' },
    ],
    keyTips: [
      'Advance the adversary turns to observe which defensive layer blocks the attack and which layer allows progression.',
      'Toggle 7-layer defensive controls to experiment with different security architectures and achieve a 100% Defense Victory.',
      'Review the post-game debrief to understand which controls provided the highest return on security investment.',
    ],
  },
  threatmodel: {
    title: 'Threat Modeling Studio Perspective',
    subtitle: 'Interactive STRIDE Risk Matrix, Visual Attack Trees & Zero-Trust Audit Logger',
    badgeLabel: 'Architectural Security & ZTNA Auditing',
    icon: Cpu,
    purpose:
      'The Threat Modeling Studio enables architectural risk evaluation before writing code. Build visual attack trees across mobile hardware, OS, app, and cloud backend boundaries, evaluate threats using the STRIDE matrix, and monitor dynamic device evaluations with the Real-Time Zero-Trust (ZTNA) Audit Logger.',
    attackerPerspective: [
      'Exploiting Trust Boundaries: Attackers target the seams between components—such as insecure deep links between web and native code.',
      'Spoofing and Tampering: Identifying interfaces that lack cryptographic authentication (e.g. exported Android activities without signature permissions).',
      'Denial of Service & Repudiation: Attacking communication channels with unauthenticated frames or clearing local transaction logs.',
    ],
    defenderPerspective: [
      'STRIDE Threat Identification: Systematically evaluate Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege.',
      'Zero-Trust Network Access (ZTNA): Enforce continuous policy evaluation: "Never Trust, Always Verify" evaluating device patch level, biometric lock, and network.',
      'Architectural Attack Trees: Trace root goals down to specific leaf exploits to verify that every path has at least one mandatory mitigation.',
    ],
    standards: [
      { code: 'Microsoft STRIDE', label: 'Threat Modeling Methodology' },
      { code: 'NIST SP 800-207', label: 'Zero Trust Architecture Guidelines' },
      { code: 'OWASP Threat Dragon', label: 'Open-Source Threat Modeling Framework' },
    ],
    keyTips: [
      'Toggle hardening controls in the Attack Tree to watch risk scores drop and trust boundaries seal in real time.',
      'Inspect the Zero-Trust Audit Logger to see dynamic ALLOW, DENY, and QUARANTINE decision traces based on simulated device posture.',
      'Deploy your hardened threat model profile directly to the Hacker Sandbox to verify defense efficacy.',
    ],
  },
  studio: {
    title: 'Scenario Studio Perspective',
    subtitle: 'Author Custom Handsets, Vulnerable Apps, CTF Missions & Portable JSON Bundles',
    badgeLabel: 'Custom Research & Scenario Authoring',
    icon: FolderPlus,
    purpose:
      'Scenario Studio empowers instructors, researchers, and students to build custom cybersecurity challenges. Design custom virtual handsets with specific OS patch baselines, author vulnerable applications with custom permission risks, configure new CTF challenges, and export/import portable local JSON bundles.',
    attackerPerspective: [
      'Realistic Target Creation: Security researchers construct realistic mobile lab environments that mimic real-world enterprise infrastructure.',
      'Custom Vulnerability Injection: Crafting intentional flaws (e.g. unencrypted SQLite databases, exported debug bridges) for training exercises.',
      'Challenge Validation: Verifying that authored CTF missions are solvable and have unambiguous flag verification criteria.',
    ],
    defenderPerspective: [
      'Customized Security Training: Organizations can tailor mobile security labs to their specific tech stack and compliance policies.',
      'Portable Knowledge Sharing: Export scenario bundles to share standardized training exercises with teammates or students offline.',
      'Zero-Trust Validation: Test-drive authored devices in the Hacker Sandbox and CTF Arena before deploying to student cohorts.',
    ],
    standards: [
      { code: 'JSON Schema v7', label: 'Portable Scenario Bundle Structure' },
      { code: 'NICE Framework', label: 'Hands-on Cybersecurity Curriculum Design' },
      { code: 'MITRE ATT&CK Custom Playbooks', label: 'Custom Adversary Emulation Scenarios' },
    ],
    keyTips: [
      'Export your created handsets and CTF challenges as JSON bundles to backup your work or share with colleagues.',
      'Import sample scenario bundles to test external mobile security challenges locally in your browser.',
      'Click "Test in Sandbox" to immediately boot your custom handset profile in the live terminal environment.',
    ],
  },
};

export default function PerspectiveNotesGuide({
  perspective,
  onNavigateToPerspective,
}: PerspectiveNotesGuideProps) {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'redteam' | 'blueteam' | 'standards'>('overview');

  const detail = PERSPECTIVE_DATA[perspective] || PERSPECTIVE_DATA.academy;
  const Icon = detail.icon;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden transition-all duration-200">
      {/* Perspective Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 bg-[#0E1526] border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-950/60 border border-sky-500/30 text-sky-400 shrink-0">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-sky-400 font-semibold uppercase tracking-wider">
                {detail.badgeLabel}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400">Operational Clarity Notes</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-100">
              {detail.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1 text-xs">
            {[
              { id: 'overview' as const, label: 'Overview & Objectives' },
              { id: 'redteam' as const, label: 'Attacker Vectors' },
              { id: 'blueteam' as const, label: 'Defender Hardening' },
              { id: 'standards' as const, label: 'Standards & Tips' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveSubTab(tab.id);
                  setIsExpanded(true);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSubTab === tab.id && isExpanded
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors cursor-pointer shrink-0"
            title={isExpanded ? 'Collapse notes' : 'Expand notes'}
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Content Area */}
      {isExpanded && (
        <div className="p-5 sm:p-6 space-y-4 text-xs">
          {activeSubTab === 'overview' && (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-2">
                <div className="flex items-center gap-2 text-slate-200 font-semibold">
                  <HelpCircle className="h-4 w-4 text-sky-400" />
                  <span>Purpose &amp; Operational Context</span>
                </div>
                <p className="text-slate-300 leading-relaxed text-sm">
                  {detail.purpose}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                {detail.keyTips.map((tip, idx) => (
                  <div key={idx} className="rounded-lg border border-slate-800/80 bg-[#0B1120] p-3.5 space-y-1.5">
                    <span className="text-[11px] font-mono text-sky-400 font-semibold block">
                      KEY TAKEAWAY #{idx + 1}
                    </span>
                    <p className="text-slate-300 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'redteam' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-amber-400 font-semibold">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" />
                  Attacker Mindset &amp; Exploitation Methodology
                </span>
                <span className="font-mono text-slate-500">Red-Team Playbook</span>
              </div>
              <div className="space-y-2.5">
                {detail.attackerPerspective.map((point, idx) => (
                  <div key={idx} className="rounded-lg border border-amber-500/25 bg-amber-950/15 p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-amber-200 font-semibold">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span>Vector {idx + 1}: {point.split(':')[0]}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed pl-3.5">
                      {point.split(':').slice(1).join(':')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'blueteam' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  Defender Hardening &amp; Blue-Team Countermeasures
                </span>
                <span className="font-mono text-slate-500">Verified Hardening Guide</span>
              </div>
              <div className="space-y-2.5">
                {detail.defenderPerspective.map((point, idx) => (
                  <div key={idx} className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-3.5 space-y-1">
                    <div className="flex items-center gap-2 text-emerald-200 font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Control {idx + 1}: {point.split(':')[0]}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed pl-5">
                      {point.split(':').slice(1).join(':')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'standards' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-slate-200 font-semibold block text-xs">
                  Applicable Cybersecurity Standards &amp; Industry Frameworks:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {detail.standards.map((std, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 space-y-1">
                      <span className="font-mono text-sky-400 font-semibold block text-xs">
                        {std.code}
                      </span>
                      <p className="text-slate-300 text-xs">{std.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs text-slate-400 space-y-2">
                <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-sky-400" />
                  Zero-Trust Educational Guarantee
                </p>
                <p className="leading-relaxed">
                  Every simulation, terminal command, and inspection tool in this perspective executes 100% locally in your browser sandbox without telemetry or external API calls.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
