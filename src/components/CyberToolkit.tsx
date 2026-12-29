import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  FileSearch,
  KeyRound,
  Link2,
  Lock,
  Network,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  CODE_AUDIT_ARTIFACTS,
  JWT_PRESETS,
  MANIFEST_PERMISSIONS,
  SIMULATED_PACKETS,
  SMISHING_PRESETS,
} from '../data/toolkitData';
import { SimulatedPacket, TargetLayer } from '../types/lab';
import { sanitizePlainInput } from '../utils/security';
import HsmKeyInspector from './HsmKeyInspector';
import FridaPinningBypassLab from './FridaPinningBypassLab';
import WifiJammingTimerLab from './WifiJammingTimerLab';
import ThreatIntelFeed from './ThreatIntelFeed';

type ToolkitTab =
  | 'packets'
  | 'wifi-defense'
  | 'smishing'
  | 'manifest'
  | 'crypto'
  | 'intel'
  | 'decompiler'
  | 'jwt'
  | 'hsm'
  | 'frida'
  | 'wifi-timer';

function toBase64Url(input: string): string {
  try {
    const bytes = new TextEncoder().encode(input);
    let bin = '';
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  } catch {
    return '';
  }
}

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function estimateCrackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 3.15e12) return 'Millions of years';
  if (seconds < 1) return 'Under 1 second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
  return `${Math.round(seconds / 31536000).toLocaleString()} years`;
}

interface CyberToolkitProps {
  mitigatedAdvisoryIds?: string[];
  onToggleMitigateAdvisory?: (advisoryId: string) => void;
  onStudyLayer?: (layer: TargetLayer) => void;
  onProbeLayerInSandbox?: (layer: TargetLayer) => void;
  initialTab?: ToolkitTab;
}

export default function CyberToolkit({
  mitigatedAdvisoryIds,
  onToggleMitigateAdvisory,
  onStudyLayer,
  onProbeLayerInSandbox,
  initialTab,
}: CyberToolkitProps) {
  const [activeTab, setActiveTab] = useState<ToolkitTab>(initialTab || 'packets');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // 1. Packet Inspector State
  const [defenses, setDefenses] = useState({
    wifi: false,
    tls: false,
    dns: false,
    vpn: false,
  });
  const [packetFilter, setPacketFilter] = useState<'all' | 'exposed' | 'encrypted'>('all');
  const [selectedPacketId, setSelectedPacketId] = useState<string>(SIMULATED_PACKETS[0].id);

  // 2. Smishing / URL Forensics State
  const [urlInput, setUrlInput] = useState<string>(SMISHING_PRESETS[0].url);
  const [senderInput, setSenderInput] = useState<string>(SMISHING_PRESETS[0].sender);

  // 3. Manifest & Permission Auditor State
  const [appCategory, setAppCategory] = useState<'utility' | 'banking' | 'delivery'>('utility');
  const [selectedPerms, setSelectedPerms] = useState<string[]>([
    'CAMERA',
    'READ_CONTACTS',
    'RECORD_AUDIO',
    'ACCESS_FINE_LOCATION',
  ]);
  const [allowBackup, setAllowBackup] = useState<boolean>(true);
  const [cleartextTraffic, setCleartextTraffic] = useState<boolean>(true);

  // 4. Local Crypto & Entropy Lab State
  const [cryptoInput, setCryptoInput] = useState<string>('demo_refresh_token_9481');
  const [sha256Hex, setSha256Hex] = useState<string>('');
  const [sha512Hex, setSha512Hex] = useState<string>('');
  const [aesCipherHex, setAesCipherHex] = useState<string>('');
  const [passcodeSample, setPasscodeSample] = useState<string>('4829');

  // 5. APK / Source Code Secret Auditor State
  const [selectedCodeId, setSelectedCodeId] = useState<string>(CODE_AUDIT_ARTIFACTS[0].id);
  const [showPatchedCode, setShowPatchedCode] = useState<boolean>(false);
  const [customCodeSample, setCustomCodeSample] = useState<string>(
    'android:allowBackup="true"\nconst val API_SECRET = "vg_demo_secret_token_2026"'
  );

  // 6. JWT & Session Tamper Lab State
  const [selectedJwtId, setSelectedJwtId] = useState<string>(JWT_PRESETS[0].id);
  const [jwtHeaderInput, setJwtHeaderInput] = useState<string>(JWT_PRESETS[0].headerJson);
  const [jwtPayloadInput, setJwtPayloadInput] = useState<string>(JWT_PRESETS[0].payloadJson);
  const [jwtSigLabel, setJwtSigLabel] = useState<string>(JWT_PRESETS[0].signatureLabel);

  // 7. Interactive Wi-Fi Shield & Wireless Blocking Lab State
  const [wifiBlocking, setWifiBlocking] = useState({
    pmfWpa3: false,
    macAutoJoinBlock: false,
    widsNacBlock: false,
    dnsSinkhole: false,
  });
  const [wifiTargetInput, setWifiTargetInput] = useState<string>('Cafe_Free_Guest');

  useEffect(() => {
    let cancelled = false;
    async function computeLocalCrypto() {
      const encoder = new TextEncoder();
      const data = encoder.encode(cryptoInput || '');
      try {
        if (typeof window !== 'undefined' && window.crypto?.subtle) {
          const [h256, h512, key] = await Promise.all([
            window.crypto.subtle.digest('SHA-256', data),
            window.crypto.subtle.digest('SHA-512', data),
            window.crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
              'encrypt',
            ]),
          ]);
          const iv = window.crypto.getRandomValues(new Uint8Array(12));
          const encrypted = await window.crypto.subtle.encrypt(
            { name: 'AES-GCM', iv },
            key,
            data
          );
          if (!cancelled) {
            setSha256Hex(bufferToHex(h256));
            setSha512Hex(bufferToHex(h512));
            setAesCipherHex(
              `iv:${bufferToHex(iv.buffer)} · ct:${bufferToHex(encrypted).slice(0, 48)}...`
            );
          }
        }
      } catch {
        if (!cancelled) {
          setSha256Hex('Web Crypto unavailable in current browser context');
        }
      }
    }
    computeLocalCrypto();
    return () => {
      cancelled = true;
    };
  }, [cryptoInput]);

  // Packet helpers
  const isPacketProtected = (pkt: SimulatedPacket): boolean => {
    return pkt.protectedBy.some((key) => defenses[key]);
  };

  const visiblePackets = useMemo(() => {
    return SIMULATED_PACKETS.filter((pkt) => {
      const secured = isPacketProtected(pkt);
      if (packetFilter === 'exposed') return !secured;
      if (packetFilter === 'encrypted') return secured;
      return true;
    });
  }, [defenses, packetFilter]);

  const selectedPacket =
    SIMULATED_PACKETS.find((p) => p.id === selectedPacketId) ?? SIMULATED_PACKETS[0];

  // URL Forensics Analysis
  const urlAnalysis = useMemo(() => {
    const raw = urlInput.trim();
    const flags: { severity: 'High' | 'Medium' | 'Nominal'; label: string }[] = [];
    let protocol = 'Unknown';
    let host = '';
    let rootDomain = '';
    let subdomains = '';
    let querySummary = 'None';

    try {
      const normalized = raw.includes('://') ? raw : `https://${raw}`;
      const parsed = new URL(normalized);
      protocol = parsed.protocol.replace(':', '').toUpperCase();
      host = parsed.hostname;
      const parts = host.split('.').filter(Boolean);
      rootDomain = parts.length >= 2 ? parts.slice(-2).join('.') : host;
      subdomains = parts.length > 2 ? parts.slice(0, -2).join('.') : 'None';
      querySummary = parsed.search ? parsed.search : 'None';

      if (parsed.protocol === 'http:') {
        flags.push({
          severity: 'High',
          label: 'Unencrypted HTTP link — credentials sent in plaintext.',
        });
      }
      if (host.includes('xn--')) {
        flags.push({
          severity: 'High',
          label: 'Punycode (xn--) detected — common homograph lookalike technique.',
        });
      }
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
        flags.push({
          severity: 'High',
          label: 'Raw IP address host instead of a verified brand domain.',
        });
      }
      if (parts.length >= 3 && /(bank|secure|verify|login|post|parcel|auth)/i.test(subdomains)) {
        flags.push({
          severity: 'High',
          label: `Deceptive brand keywords in subdomain ("${subdomains}") masking true root "${rootDomain}".`,
        });
      }
      if (/(redirect=|autoconfirm=|token=|session=)/i.test(parsed.search)) {
        flags.push({
          severity: 'Medium',
          label: 'Suspicious redirect or auto-confirm query parameters detected.',
        });
      }
      if (rootDomain.endsWith('.test') || rootDomain.includes('verify-')) {
        flags.push({
          severity: 'Medium',
          label: 'Unfamiliar verification/test domain — verify against official app or bookmark.',
        });
      }
    } catch {
      flags.push({
        severity: 'Medium',
        label: 'Malformed URL structure — inspect carefully before opening.',
      });
    }

    if (flags.length === 0) {
      flags.push({
        severity: 'Nominal',
        label: 'No common phishing URL indicators detected in local parser.',
      });
    }

    const highCount = flags.filter((f) => f.severity === 'High').length;
    const verdict =
      highCount > 0 ? 'High Risk' : flags.some((f) => f.severity === 'Medium') ? 'Suspicious' : 'Nominal';

    return { protocol, host, rootDomain, subdomains, querySummary, flags, verdict };
  }, [urlInput]);

  // Manifest Auditor Analysis
  const manifestReport = useMemo(() => {
    const issues: { severity: 'Critical' | 'High' | 'Medium'; message: string }[] = [];

    if (appCategory === 'utility') {
      if (selectedPerms.includes('READ_CONTACTS')) {
        issues.push({
          severity: 'High',
          message: 'Utility apps have no functional need for READ_CONTACTS.',
        });
      }
      if (selectedPerms.includes('RECORD_AUDIO')) {
        issues.push({
          severity: 'Critical',
          message: 'Microphone permission in a utility app enables background audio risk.',
        });
      }
      if (selectedPerms.includes('ACCESS_FINE_LOCATION')) {
        issues.push({
          severity: 'High',
          message: 'Precise GPS tracking is unrelated to basic utility features.',
        });
      }
    }

    if (selectedPerms.includes('BIND_ACCESSIBILITY_SERVICE')) {
      issues.push({
        severity: 'Critical',
        message:
          'Accessibility binding can read sensitive screen contents and dispatch taps across other apps.',
      });
    }

    if (
      selectedPerms.includes('BIND_ACCESSIBILITY_SERVICE') &&
      selectedPerms.includes('REQUEST_INSTALL_PACKAGES')
    ) {
      issues.push({
        severity: 'Critical',
        message:
          'High-risk combination: Accessibility + Package Installer enables automated dropper behavior.',
      });
    }

    if (allowBackup) {
      issues.push({
        severity: 'Medium',
        message: 'android:allowBackup="true" may replicate app storage outside encrypted keystore.',
      });
    }

    if (cleartextTraffic) {
      issues.push({
        severity: 'High',
        message: 'usesCleartextTraffic="true" allows unencrypted HTTP requests on open Wi-Fi.',
      });
    }

    return issues;
  }, [appCategory, selectedPerms, allowBackup, cleartextTraffic]);

  const togglePermission = (permId: string) => {
    setSelectedPerms((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  // Passcode Entropy Analysis
  const entropyMetrics = useMemo(() => {
    const val = passcodeSample;
    let pool = 0;
    if (/[0-9]/.test(val)) pool += 10;
    if (/[a-z]/.test(val)) pool += 26;
    if (/[A-Z]/.test(val)) pool += 26;
    if (/[^0-9a-zA-Z]/.test(val)) pool += 32;
    if (pool === 0) pool = 10;

    const length = val.length;
    const bits = length > 0 ? Math.round(length * Math.log2(pool)) : 0;
    const combinations = length > 0 ? Math.pow(pool, length) : 0;

    // 100k guesses/sec unthrottled offline vs 1 attempt per 30s hardware enclave average
    const unthrottledSec = combinations / 100_000;
    const enclaveSec = combinations * 15;

    let strengthLabel: 'Weak' | 'Moderate' | 'Strong' = 'Weak';
    if (bits >= 60) strengthLabel = 'Strong';
    else if (bits >= 35) strengthLabel = 'Moderate';

    return {
      pool,
      length,
      bits,
      strengthLabel,
      unthrottledTime: estimateCrackTime(unthrottledSec),
      enclaveTime: estimateCrackTime(enclaveSec),
    };
  }, [passcodeSample]);

  const base64Encoded = useMemo(() => {
    try {
      const bytes = new TextEncoder().encode(cryptoInput);
      let bin = '';
      bytes.forEach((b) => {
        bin += String.fromCharCode(b);
      });
      return btoa(bin);
    } catch {
      return '';
    }
  }, [cryptoInput]);

  // Static Code & Secret Scanner helpers
  const selectedCodeArtifact =
    CODE_AUDIT_ARTIFACTS.find((a) => a.id === selectedCodeId) ?? CODE_AUDIT_ARTIFACTS[0];

  const customSnippetFindings = useMemo(() => {
    const hits: { severity: 'Critical' | 'High' | 'Medium'; message: string }[] = [];
    const text = customCodeSample;
    if (/allowBackup\s*=\s*["']true["']/i.test(text)) {
      hits.push({
        severity: 'High',
        message: 'android:allowBackup="true" exposes app preferences to USB/cloud backup extraction.',
      });
    }
    if (/debuggable\s*=\s*["']true["']/i.test(text)) {
      hits.push({
        severity: 'Critical',
        message: 'android:debuggable="true" enables runtime debugger attachment in release.',
      });
    }
    if (/usesCleartextTraffic\s*=\s*["']true["']|cleartextTrafficPermitted\s*=\s*["']true["']/i.test(text)) {
      hits.push({
        severity: 'High',
        message: 'Cleartext HTTP traffic allowed — downgrade/MitM exposure on untrusted Wi-Fi.',
      });
    }
    if (/kSecAttrAccessibleAlways/i.test(text)) {
      hits.push({
        severity: 'Critical',
        message: 'iOS Keychain kSecAttrAccessibleAlways readable while device is locked.',
      });
    }
    if (/addJavascriptInterface/i.test(text)) {
      hits.push({
        severity: 'High',
        message: 'WebView addJavascriptInterface detected — audit host allowlisting strictly.',
      });
    }
    if (/(SECRET|API_KEY|TOKEN|PASSWORD)\s*[:=]\s*["'][^"']{6,}["']/i.test(text)) {
      hits.push({
        severity: 'Critical',
        message: 'Hardcoded secret or token assignment detected inside client source.',
      });
    }
    return hits;
  }, [customCodeSample]);

  // JWT Audit Analysis
  const jwtAudit = useMemo(() => {
    const findings: { severity: 'Critical' | 'High' | 'Nominal'; text: string }[] = [];
    let parsedHeader: Record<string, unknown> | null = null;
    let parsedPayload: Record<string, unknown> | null = null;

    try {
      parsedHeader = JSON.parse(jwtHeaderInput) as Record<string, unknown>;
    } catch {
      findings.push({ severity: 'Critical', text: 'Malformed JWT Header JSON.' });
    }
    try {
      parsedPayload = JSON.parse(jwtPayloadInput) as Record<string, unknown>;
    } catch {
      findings.push({ severity: 'Critical', text: 'Malformed JWT Claims Payload JSON.' });
    }

    const alg = String(parsedHeader?.alg ?? '').toLowerCase();
    if (alg === 'none' || !alg) {
      findings.push({
        severity: 'Critical',
        text: 'Signature stripping detected (alg: "none") — unverified claims must be rejected.',
      });
    } else if (alg === 'hs256') {
      findings.push({
        severity: 'High',
        text: 'Symmetric HS256 algorithm — susceptible to offline secret brute-forcing if shared key is weak.',
      });
    }

    if (!jwtSigLabel.trim()) {
      findings.push({
        severity: 'Critical',
        text: 'Empty signature segment — token lacks cryptographic integrity proof.',
      });
    }

    if (parsedPayload) {
      if (typeof parsedPayload.exp !== 'number') {
        findings.push({
          severity: 'High',
          text: 'Missing "exp" expiration claim — stolen bearer token stays valid indefinitely.',
        });
      }
      if (parsedPayload.role === 'admin' || String(parsedPayload.scope ?? '').includes('all')) {
        findings.push({
          severity: 'High',
          text: 'Elevated privilege claim ("role": "admin" or wildcard scope) inside client-modifiable token.',
        });
      }
      if (parsedPayload.device_attest === false) {
        findings.push({
          severity: 'High',
          text: 'device_attest=false — token is not bound to verified silicon device integrity.',
        });
      }
      if (typeof parsedPayload.signing_hint === 'string') {
        findings.push({
          severity: 'Critical',
          text: `Weak secret hint "${parsedPayload.signing_hint}" leaked in token metadata.`,
        });
      }
    }

    if (findings.length === 0) {
      findings.push({
        severity: 'Nominal',
        text: 'Asymmetric ES256 signature, short TTL expiration, and device attestation checks satisfied.',
      });
    }

    const encodedToken = `${toBase64Url(jwtHeaderInput)}.${toBase64Url(jwtPayloadInput)}.${
      jwtSigLabel ? toBase64Url(jwtSigLabel) : ''
    }`;
    const hasCritical = findings.some((f) => f.severity === 'Critical');
    const hasHigh = findings.some((f) => f.severity === 'High');

    return {
      encodedToken,
      findings,
      verdict: hasCritical ? 'REJECTED — Tamper / Forgery Risk' : hasHigh ? 'WARN — Weak Policy' : 'ACCEPTED — Zero-Trust Compliant',
    };
  }, [jwtHeaderInput, jwtPayloadInput, jwtSigLabel]);

  return (
    <section id="toolkit" className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-sky-400">
            Cyber Security Engineering Toolkit · 100% Local Browser Execution
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
            Hands-On Inspection &amp; Forensics Labs
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Eight interactive diagnostic labs running locally in your browser with zero external
            APIs or keys: packet dissection, Wi-Fi blocking technologies, URL forensics, manifests,
            Web Crypto, static APK auditing, JWT testing, and CVE threat intel.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1 self-start"
          role="tablist"
          aria-label="Cyber Toolkit tools"
        >
          {[
            { id: 'packets' as const, label: 'Packet Inspector', icon: Network },
            { id: 'wifi-defense' as const, label: 'Wi-Fi Shield Lab', icon: Wifi },
            { id: 'smishing' as const, label: 'URL Forensics', icon: Link2 },
            { id: 'manifest' as const, label: 'Manifest Auditor', icon: Smartphone },
            { id: 'crypto' as const, label: 'Crypto & Entropy', icon: KeyRound },
            { id: 'decompiler' as const, label: 'Code & Secret Audit', icon: Code2 },
            { id: 'jwt' as const, label: 'JWT Token Lab', icon: FileSearch },
            { id: 'hsm' as const, label: 'HSM Key Inspector', icon: Lock },
            { id: 'frida' as const, label: 'Frida & Pinning Lab', icon: Code2 },
            { id: 'wifi-timer' as const, label: 'Wi-Fi Timed Jamming', icon: Zap },
            { id: 'intel' as const, label: 'Threat Intel Feed', icon: Radio },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Interactive Packet & TLS Inspector */}
      {activeTab === 'packets' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Toggle Transport Defenses to Watch Traffic Encrypt in Real Time
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Inspect how network-level and app-level protections transform readable frames
                  into encrypted ciphertext.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
                {(['all', 'exposed', 'encrypted'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPacketFilter(f)}
                    className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                      packetFilter === f
                        ? 'bg-slate-800 text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { key: 'wifi' as const, label: 'WPA3 Wi-Fi Encryption' },
                { key: 'tls' as const, label: 'Dual SPKI Pinning' },
                { key: 'dns' as const, label: 'Private DNS (DoT)' },
                { key: 'vpn' as const, label: 'Encrypted VPN Tunnel' },
              ].map((toggle) => {
                const enabled = defenses[toggle.key];
                return (
                  <button
                    key={toggle.key}
                    type="button"
                    onClick={() =>
                      setDefenses((prev) => ({ ...prev, [toggle.key]: !prev[toggle.key] }))
                    }
                    className={`flex items-center justify-between gap-2 rounded-lg border px-4 py-3 text-xs font-medium transition-colors cursor-pointer ${
                      enabled
                        ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-200'
                        : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{toggle.label}</span>
                    <span className={enabled ? 'text-emerald-400' : 'text-slate-500'}>
                      {enabled ? 'On' : 'Off'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-100">
                  Simulated Wire Capture
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-400">
                  {visiblePackets.length} frames
                </span>
              </div>

              <div className="divide-y divide-slate-800/80">
                {visiblePackets.map((pkt) => {
                  const secured = isPacketProtected(pkt);
                  const selected = selectedPacket.id === pkt.id;
                  return (
                    <button
                      key={pkt.id}
                      type="button"
                      onClick={() => setSelectedPacketId(pkt.id)}
                      className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                        selected ? 'bg-[#162032]' : 'hover:bg-slate-900/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono tabular-nums text-slate-400">
                          {pkt.timestamp} · {pkt.protocol} · {pkt.src} → {pkt.dst}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            secured ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {secured ? (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Encrypted
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="h-3.5 w-3.5" />
                              Readable
                            </>
                          )}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-100">{pkt.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">Frame Dissection</h3>
                <span className="font-mono text-xs text-sky-400">{selectedPacket.protocol}</span>
              </div>

              <pre className="rounded-lg border border-slate-800 bg-[#070B14] p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words text-slate-200">
                {isPacketProtected(selectedPacket)
                  ? selectedPacket.encryptedPayload
                  : selectedPacket.cleartextPayload}
              </pre>

              <p className="text-xs text-slate-400 leading-relaxed">
                <span className="font-semibold text-slate-200">Analysis Note: </span>
                {selectedPacket.riskNote}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Smishing & URL Forensics */}
      {activeTab === 'smishing' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Inspect Suspicious SMS &amp; Deep Links Locally
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Pick a sample smishing alert or paste any URL to dissect its registered root domain,
                homograph encoding, and redirect parameters.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SMISHING_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setUrlInput(preset.url);
                    setSenderInput(preset.sender);
                  }}
                  className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="sender-input"
                  className="block text-xs font-medium text-slate-400 mb-1.5"
                >
                  Sender Header
                </label>
                <input
                  id="sender-input"
                  type="text"
                  value={senderInput}
                  onChange={(e) => setSenderInput(sanitizePlainInput(e.target.value, 64))}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="url-input"
                  className="block text-xs font-medium text-slate-400 mb-1.5"
                >
                  URL to Dissect
                </label>
                <input
                  id="url-input"
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(sanitizePlainInput(e.target.value, 512))}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 font-mono text-xs text-sky-300 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <h3 className="text-base font-semibold text-slate-100">Forensic Breakdown</h3>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  urlAnalysis.verdict === 'High Risk'
                    ? 'text-rose-400'
                    : urlAnalysis.verdict === 'Suspicious'
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {urlAnalysis.verdict === 'Nominal' ? (
                  <ShieldCheck className="h-4 w-4" />
                ) : (
                  <ShieldAlert className="h-4 w-4" />
                )}
                Verdict: {urlAnalysis.verdict}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
                <p className="text-slate-400">Protocol</p>
                <p className="mt-1 font-mono text-slate-100">{urlAnalysis.protocol}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
                <p className="text-slate-400">True Registered Root Domain</p>
                <p className="mt-1 font-mono text-sky-300 break-all">
                  {urlAnalysis.rootDomain || '—'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
                <p className="text-slate-400">Subdomain Decoy Chain</p>
                <p className="mt-1 font-mono text-slate-200 break-all">
                  {urlAnalysis.subdomains}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3">
                <p className="text-slate-400">Query String</p>
                <p className="mt-1 font-mono text-slate-200 break-all">
                  {urlAnalysis.querySummary}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-400">Detected Indicators</p>
              {urlAnalysis.flags.map((flag, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-800 bg-[#0B1120] px-4 py-3 text-xs text-slate-200 flex items-start gap-2.5"
                >
                  {flag.severity === 'Nominal' ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        flag.severity === 'High' ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    />
                  )}
                  <span>{flag.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Interactive App Manifest & Permission Auditor */}
      {activeTab === 'manifest' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Simulate App Manifest Configuration
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Toggle permissions and security flags to see which attack surfaces emerge.
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
                {(['utility', 'banking', 'delivery'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setAppCategory(cat)}
                    className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                      appCategory === cat
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MANIFEST_PERMISSIONS.map((perm) => {
                const active = selectedPerms.includes(perm.id);
                return (
                  <button
                    key={perm.id}
                    type="button"
                    onClick={() => togglePermission(perm.id)}
                    className={`text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-500/60 bg-[#162032]'
                        : 'border-slate-800 bg-[#0B1120] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-100 truncate">{perm.id}</span>
                      <span className={active ? 'text-sky-300 font-medium' : 'text-slate-500'}>
                        {active ? 'Granted' : 'Off'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{perm.summary}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setAllowBackup((v) => !v)}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 text-xs cursor-pointer"
              >
                <span className="font-mono text-slate-200">allowBackup</span>
                <span className={allowBackup ? 'text-amber-400 font-medium' : 'text-emerald-400'}>
                  {allowBackup ? 'true (Risky)' : 'false (Safe)'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCleartextTraffic((v) => !v)}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 text-xs cursor-pointer"
              >
                <span className="font-mono text-slate-200">cleartextTraffic</span>
                <span
                  className={cleartextTraffic ? 'text-amber-400 font-medium' : 'text-emerald-400'}
                >
                  {cleartextTraffic ? 'true (Risky)' : 'false (Safe)'}
                </span>
              </button>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
              <h3 className="text-base font-semibold text-slate-100">
                Manifest Security Evaluation
              </h3>
              <span className="font-mono tabular-nums text-xs text-slate-400">
                {manifestReport.length} findings
              </span>
            </div>

            {manifestReport.length === 0 ? (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 p-5 text-sm text-emerald-200 flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>
                  Clean Least-Privilege Manifest — no high-risk permission or backup exposures
                  detected.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {manifestReport.map((issue, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 flex items-start gap-3 text-xs"
                  >
                    <AlertTriangle
                      className={`h-4 w-4 shrink-0 mt-0.5 ${
                        issue.severity === 'Critical'
                          ? 'text-rose-400'
                          : issue.severity === 'High'
                          ? 'text-amber-400'
                          : 'text-sky-400'
                      }`}
                    />
                    <div>
                      <p className="font-semibold text-slate-200">{issue.severity} Risk</p>
                      <p className="mt-1 text-slate-400 leading-relaxed">{issue.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Local Web Crypto & Passcode Entropy Lab */}
      {activeTab === 'crypto' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Lock className="h-4 w-4 text-sky-400" />
                Encoding vs. Hashing vs. AES-256-GCM (Local Web Crypto)
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Computed directly in your browser using native SubtleCrypto—showing why Base64 is
                not security and how real hashes and authenticated encryption behave.
              </p>
            </div>

            <div>
              <label
                htmlFor="crypto-plaintext"
                className="block text-xs font-medium text-slate-400 mb-1.5"
              >
                Sample Secret / Token String
              </label>
              <input
                id="crypto-plaintext"
                type="text"
                value={cryptoInput}
                onChange={(e) => setCryptoInput(sanitizePlainInput(e.target.value, 256))}
                className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-amber-400 font-medium">
                  Base64 Encoding (Reversible — NOT Encryption)
                </p>
                <p className="mt-1 font-mono text-slate-200 break-all">{base64Encoded || '—'}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-sky-400 font-medium">SHA-256 One-Way Digest</p>
                <p className="mt-1 font-mono text-slate-200 break-all">{sha256Hex || '—'}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-sky-400 font-medium">SHA-512 One-Way Digest</p>
                <p className="mt-1 font-mono text-slate-200 break-all">{sha512Hex || '—'}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-emerald-400 font-medium">
                  AES-256-GCM Authenticated Ciphertext
                </p>
                <p className="mt-1 font-mono text-slate-200 break-all">{aesCipherHex || '—'}</p>
              </div>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Device Passcode &amp; Hardware Throttle Estimator
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Compare unthrottled brute-force speeds against hardware Secure Enclave rate
                limiting.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: '4-Digit PIN', val: '4829' },
                { label: '6-Digit PIN', val: '839201' },
                { label: '8-Char Mixed', val: 'K9#mP2xQ' },
                { label: '14-Char Passphrase', val: 'Cedar-Orbit-74' },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setPasscodeSample(p.val)}
                  className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="passcode-input"
                className="block text-xs font-medium text-slate-400 mb-1.5"
              >
                Test Sample Passcode (Do not enter real passwords)
              </label>
              <input
                id="passcode-input"
                type="text"
                value={passcodeSample}
                onChange={(e) => setPasscodeSample(sanitizePlainInput(e.target.value, 64))}
                className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-slate-400">Length / Pool</p>
                <p className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-100">
                  {entropyMetrics.length} chars · {entropyMetrics.pool}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-slate-400">Entropy</p>
                <p className="mt-1 font-mono tabular-nums text-sm font-semibold text-sky-300">
                  {entropyMetrics.bits} bits
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5">
                <p className="text-slate-400">Rating</p>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    entropyMetrics.strengthLabel === 'Strong'
                      ? 'text-emerald-400'
                      : entropyMetrics.strengthLabel === 'Moderate'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {entropyMetrics.strengthLabel}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 flex items-center justify-between gap-4">
                <span className="text-slate-300">Offline Unthrottled Guess Rate (100k/s)</span>
                <span className="font-mono tabular-nums text-amber-300 font-semibold">
                  {entropyMetrics.unthrottledTime}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 flex items-center justify-between gap-4">
                <span className="text-slate-300">Hardware Enclave Backoff Rate</span>
                <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                  {entropyMetrics.enclaveTime}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Simulated Live Threat Intelligence Feed */}
      {activeTab === 'intel' && (
        <ThreatIntelFeed
          mitigatedAdvisoryIds={mitigatedAdvisoryIds}
          onToggleMitigateAdvisory={onToggleMitigateAdvisory}
          onStudyLayer={onStudyLayer}
          onProbeLayerInSandbox={onProbeLayerInSandbox}
        />
      )}

      {/* TAB 6: APK / Source Code Secret & Sink Auditor */}
      {activeTab === 'decompiler' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CODE_AUDIT_ARTIFACTS.map((artifact) => {
              const selected = artifact.id === selectedCodeArtifact.id;
              return (
                <button
                  key={artifact.id}
                  type="button"
                  onClick={() => {
                    setSelectedCodeId(artifact.id);
                    setShowPatchedCode(false);
                  }}
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                    selected
                      ? 'border-sky-500/80 bg-[#162032]'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-mono text-sky-400">{artifact.platform}</p>
                  <p className="text-sm font-semibold text-slate-100 truncate">
                    {artifact.filename}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                    {artifact.findings.length} static finding(s)
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-sky-400">{selectedCodeArtifact.masvsRef}</p>
                  <h3 className="text-base font-semibold text-slate-100 mt-0.5">
                    {selectedCodeArtifact.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
                  <button
                    type="button"
                    onClick={() => setShowPatchedCode(false)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !showPatchedCode
                        ? 'bg-rose-600/80 text-white'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    Vulnerable Code
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPatchedCode(true)}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showPatchedCode
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    Hardened Patch
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 font-mono text-xs overflow-x-auto space-y-1">
                {(showPatchedCode
                  ? selectedCodeArtifact.patchedCode
                  : selectedCodeArtifact.vulnerableCode
                ).map((line, i) => {
                  const lineNo = i + 1;
                  const flagged =
                    !showPatchedCode &&
                    selectedCodeArtifact.findings.some((f) => f.line === lineNo);
                  return (
                    <div
                      key={`${selectedCodeArtifact.id}-${showPatchedCode ? 'p' : 'v'}-${lineNo}`}
                      className={`flex gap-3 px-2 py-0.5 rounded ${
                        flagged ? 'bg-rose-950/40 text-rose-200' : 'text-slate-200'
                      }`}
                    >
                      <span className="text-slate-600 select-none w-5 text-right tabular-nums shrink-0">
                        {lineNo}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
                  <p className="font-semibold text-sky-300">Basic Concept</p>
                  <p className="text-slate-300 leading-relaxed">
                    {selectedCodeArtifact.beginnerExplain}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
                  <p className="font-semibold text-amber-300">Ethical Hacker Audit View</p>
                  <p className="text-slate-300 leading-relaxed">
                    {selectedCodeArtifact.hackerPerspective}
                  </p>
                </div>
              </div>
            </div>

            <div className="xl:col-span-6 space-y-6">
              <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-3">
                <h3 className="text-base font-semibold text-slate-100">
                  Line-by-Line Findings &amp; Fixes
                </h3>
                {selectedCodeArtifact.findings.map((finding) => (
                  <div
                    key={`${finding.line}-${finding.rule}`}
                    className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sky-400">
                        Line {finding.line} · {finding.rule}
                      </span>
                      <span
                        className={`font-semibold ${
                          finding.severity === 'Critical'
                            ? 'text-rose-400'
                            : finding.severity === 'High'
                            ? 'text-amber-300'
                            : 'text-sky-300'
                        }`}
                      >
                        {finding.severity}
                      </span>
                    </div>
                    <p className="text-slate-300">{finding.detail}</p>
                    <p className="text-emerald-300">Fix: {finding.fix}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-3">
                <label
                  htmlFor="custom-code-scan"
                  className="block text-sm font-semibold text-slate-100"
                >
                  Interactive Local Secret &amp; Config Scanner
                </label>
                <textarea
                  id="custom-code-scan"
                  rows={3}
                  value={customCodeSample}
                  onChange={(e) => setCustomCodeSample(sanitizePlainInput(e.target.value, 600))}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2.5 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                />
                {customSnippetFindings.length === 0 ? (
                  <p className="text-xs text-emerald-400 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    No hardcoded secrets or insecure mobile flags matched in snippet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customSnippetFindings.map((hit, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-3 py-2 text-xs text-amber-200 flex items-center gap-2"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>
                          [{hit.severity}] {hit.message}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: JWT & Session Token Tamper Lab */}
      {activeTab === 'jwt' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {JWT_PRESETS.map((preset) => {
              const selected = preset.id === selectedJwtId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedJwtId(preset.id);
                    setJwtHeaderInput(preset.headerJson);
                    setJwtPayloadInput(preset.payloadJson);
                    setJwtSigLabel(preset.signatureLabel);
                  }}
                  className={`text-left rounded-xl border p-4 transition-colors cursor-pointer space-y-1.5 ${
                    selected
                      ? 'border-sky-500/80 bg-[#162032]'
                      : 'border-slate-800 bg-[#111827] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-sky-400">JWT Case</span>
                    <span
                      className={`font-semibold ${
                        preset.riskTag === 'Hardened'
                          ? 'text-emerald-400'
                          : preset.riskTag === 'Bypassable'
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }`}
                    >
                      {preset.riskTag}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-100">{preset.label}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{preset.description}</p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-100">
                  Token Claims &amp; Signature Editor
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setJwtHeaderInput(JSON.stringify({ alg: 'none', typ: 'JWT' }, null, 2));
                      setJwtPayloadInput(
                        JSON.stringify(
                          {
                            sub: 'usr_demo_409',
                            role: 'admin',
                            scope: 'wallet:transfer:all',
                            device_attest: false,
                          },
                          null,
                          2
                        )
                      );
                      setJwtSigLabel('');
                    }}
                    className="rounded-lg border border-rose-500/50 bg-rose-950/20 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    Simulate Tamper (alg:none)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const hardened = JWT_PRESETS[2];
                      setSelectedJwtId(hardened.id);
                      setJwtHeaderInput(hardened.headerJson);
                      setJwtPayloadInput(hardened.payloadJson);
                      setJwtSigLabel(hardened.signatureLabel);
                    }}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                  >
                    Enforce ES256 Policy
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="jwt-header-json"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    JWT Header JSON
                  </label>
                  <textarea
                    id="jwt-header-json"
                    rows={5}
                    value={jwtHeaderInput}
                    onChange={(e) => setJwtHeaderInput(sanitizePlainInput(e.target.value, 500))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] p-3 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="jwt-payload-json"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    JWT Claims Payload JSON
                  </label>
                  <textarea
                    id="jwt-payload-json"
                    rows={5}
                    value={jwtPayloadInput}
                    onChange={(e) => setJwtPayloadInput(sanitizePlainInput(e.target.value, 800))}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] p-3 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1">
                <p className="text-xs font-medium text-slate-400">
                  Live Base64URL Serialized Bearer Token
                </p>
                <p className="font-mono text-xs text-sky-300 break-all">
                  {jwtAudit.encodedToken}
                </p>
              </div>
            </div>

            <div className="xl:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div>
                  <h3 className="text-base font-semibold text-slate-100">
                    Gateway Verification Audit
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Real-time local check against OWASP MASVS-AUTH &amp; API security baselines.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    jwtAudit.verdict.startsWith('ACCEPTED')
                      ? 'text-emerald-400'
                      : jwtAudit.verdict.startsWith('WARN')
                      ? 'text-amber-300'
                      : 'text-rose-400'
                  }`}
                >
                  {jwtAudit.verdict.startsWith('ACCEPTED') ? (
                    <ShieldCheck className="h-4 w-4" />
                  ) : (
                    <ShieldAlert className="h-4 w-4" />
                  )}
                  {jwtAudit.verdict}
                </span>
              </div>

              <div className="space-y-2.5">
                {jwtAudit.findings.map((f, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border p-3.5 text-xs flex items-start gap-2.5 ${
                      f.severity === 'Nominal'
                        ? 'border-emerald-500/35 bg-emerald-950/15 text-emerald-200'
                        : f.severity === 'High'
                        ? 'border-amber-500/40 bg-amber-950/20 text-amber-200'
                        : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
                    }`}
                  >
                    {f.severity === 'Nominal' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong>{f.severity}:</strong> {f.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: Interactive Wi-Fi Shield & Wireless Blocking Lab */}
      {activeTab === 'wifi-defense' && (() => {
        const enabledControls = Object.values(wifiBlocking).filter(Boolean).length;
        const shieldPct = Math.round((enabledControls / 4) * 100);

        const wirelessThreats = [
          {
            id: 'deauth-flood',
            attack: '802.11 Deauthentication Flood & Evil-Twin Reconnect',
            protocol: 'IEEE 802.11w PMF + WPA3-SAE (Dragonfly)',
            blocked: wifiBlocking.pmfWpa3,
            outcome: wifiBlocking.pmfWpa3
              ? 'Unauthenticated deauth/disassoc management frames are cryptographically verified and dropped; offline PMKID cracking blocked.'
              : 'Exposed: Legacy WPA2 frames lack management protection, allowing forged deauth kicks toward a rogue AP.',
          },
          {
            id: 'mac-tracking',
            attack: 'Probe-Request MAC Tracking & Open-AP Auto-Join',
            protocol: 'Per-SSID Randomized MAC + Auto-Join Block Policy',
            blocked: wifiBlocking.macAutoJoinBlock,
            outcome: wifiBlocking.macAutoJoinBlock
              ? 'Hardware OUI MAC is masked per SSID and unencrypted open/captive profiles require explicit user approval.'
              : 'Exposed: Broadcast probe requests leak saved SSID history and allow silent auto-association to spoofed public hotspots.',
          },
          {
            id: 'rogue-bssid',
            attack: 'Rogue BSSID Spoofing & LAN Peer-to-Peer Port Scan',
            protocol: 'WIDS Quarantine + 802.1X EAP-TLS NAC + Client Isolation',
            blocked: wifiBlocking.widsNacBlock,
            outcome: wifiBlocking.widsNacBlock
              ? 'Unknown BSSIDs are flagged and quarantined before IP assignment; AP client isolation blocks lateral SMB/ADB probes.'
              : 'Exposed: Peer stations on the same BSS subnet can run ARP spoofing or probe exposed TCP ports like :5555.',
          },
          {
            id: 'dns-exfil',
            attack: 'Tracker Telemetry & C2 Domain Exfiltration over Wi-Fi DNS',
            protocol: 'Local DNS Sinkhole + Encrypted DoT/DoH Egress Rule',
            blocked: wifiBlocking.dnsSinkhole,
            outcome: wifiBlocking.dnsSinkhole
              ? 'Known C2/ad-tracker hostnames resolve to 0.0.0.0 NXDOMAIN while outbound UDP/53 leaks are forced into authenticated DoT.'
              : 'Exposed: Plaintext port-53 lookups reveal visited domains to rogue gateways and permit C2 beacon resolution.',
          },
        ];

        const normalizedTarget = wifiTargetInput.trim().toLowerCase();
        const isDomainTarget = normalizedTarget.includes('.');
        let policyAction: 'BLOCKED' | 'ALLOWED' | 'WARN' = 'WARN';
        let policyReason =
          'Enable Wi-Fi blocking controls above to enforce automated wireless containment.';

        if (!normalizedTarget) {
          policyAction = 'WARN';
          policyReason = 'Enter or select a target SSID or domain to evaluate active firewall rules.';
        } else if (isDomainTarget) {
          const isMaliciousOrTracker =
            normalizedTarget.includes('c2') ||
            normalizedTarget.includes('malicious') ||
            normalizedTarget.includes('telemetry') ||
            normalizedTarget.includes('ad-sdk') ||
            normalizedTarget.includes('tracker');
          if (isMaliciousOrTracker) {
            if (wifiBlocking.dnsSinkhole) {
              policyAction = 'BLOCKED';
              policyReason =
                'DNS Sinkhole rule matched blocklist pattern — returned NXDOMAIN (0.0.0.0) and logged blocked query.';
            } else {
              policyAction = 'ALLOWED';
              policyReason =
                'DNS Sinkhole is OFF — untrusted domain resolves over cleartext UDP/53 on local Wi-Fi gateway.';
            }
          } else if (wifiBlocking.dnsSinkhole && wifiBlocking.pmfWpa3) {
            policyAction = 'ALLOWED';
            policyReason =
              'Permitted over encrypted DoT resolver and WPA3-PMF protected wireless transport.';
          } else {
            policyAction = 'WARN';
            policyReason =
              'Destination permitted, but missing WPA3-PMF or DoT DNS encryption leaves metadata visible on local Wi-Fi.';
          }
        } else {
          const isOpenSsid =
            normalizedTarget.includes('free') ||
            normalizedTarget.includes('guest') ||
            normalizedTarget.includes('open') ||
            normalizedTarget.includes('cafe');
          const isRogueTwin =
            normalizedTarget.includes('rogue') || normalizedTarget.includes('twin');

          if (isRogueTwin) {
            if (wifiBlocking.widsNacBlock || wifiBlocking.pmfWpa3) {
              policyAction = 'BLOCKED';
              policyReason =
                'WIDS / 802.1X NAC rejected unverified BSSID certificate and blocked association attempt.';
            } else {
              policyAction = 'ALLOWED';
              policyReason =
                'CRITICAL RISK: WIDS & 802.1X NAC are OFF — device may silently associate with spoofed Evil-Twin BSSID.';
            }
          } else if (isOpenSsid) {
            if (wifiBlocking.macAutoJoinBlock) {
              policyAction = 'BLOCKED';
              policyReason =
                'Open-Network Auto-Join Blocker prevented automatic association and masked device hardware MAC.';
            } else {
              policyAction = 'ALLOWED';
              policyReason =
                'Auto-Join Blocker is OFF — device broadcasts real MAC and auto-connects to unencrypted public hotspot.';
            }
          } else if (wifiBlocking.pmfWpa3 && wifiBlocking.widsNacBlock) {
            policyAction = 'ALLOWED';
            policyReason =
              'Verified enterprise/WPA3 SSID passed EAP-TLS certificate validation with 802.11w PMF enforced.';
          } else {
            policyAction = 'WARN';
            policyReason =
              'SSID permitted with degraded wireless controls — enable WPA3-PMF and 802.1X NAC for Zero-Trust Wi-Fi.';
          }
        }

        const presets = [
          'Cafe_Free_Guest',
          'Corp_Twin_Rogue',
          'Vanguard_Corp_8021X',
          'drop-c2.malicious-sim.test',
          'telemetry.ad-sdk.test',
          'portal.vanguardbank.com',
        ];

        return (
          <div className="space-y-6">
            <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-100">
                    Wi-Fi Blocking Stack &amp; Wireless Hardening Controls
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Toggle modern wireless blocking technologies—802.11w PMF, MAC randomization,
                    WIDS/802.1X NAC quarantine, and DNS sinkholing—to inspect how each blocks
                    wireless attacks.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold font-mono tabular-nums ${
                      shieldPct === 100
                        ? 'text-emerald-400'
                        : shieldPct >= 50
                        ? 'text-amber-300'
                        : 'text-rose-400'
                    }`}
                  >
                    {shieldPct === 100 ? (
                      <ShieldCheck className="h-4 w-4" />
                    ) : (
                      <ShieldAlert className="h-4 w-4" />
                    )}
                    {shieldPct}% Wi-Fi Shield ({enabledControls}/4)
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setWifiBlocking({
                        pmfWpa3: true,
                        macAutoJoinBlock: true,
                        widsNacBlock: true,
                        dnsSinkhole: true,
                      })
                    }
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Enable Full Blocking Stack
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setWifiBlocking({
                        pmfWpa3: false,
                        macAutoJoinBlock: false,
                        widsNacBlock: false,
                        dnsSinkhole: false,
                      })
                    }
                    className="rounded-lg border border-slate-700 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Reset Controls
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    key: 'pmfWpa3' as const,
                    label: 'WPA3-SAE + 802.11w PMF',
                    sub: 'Drops forged deauth frames',
                  },
                  {
                    key: 'macAutoJoinBlock' as const,
                    label: 'MAC Randomization & Open Block',
                    sub: 'Stops probe tracking & auto-join',
                  },
                  {
                    key: 'widsNacBlock' as const,
                    label: 'WIDS + 802.1X NAC + Isolation',
                    sub: 'Blocks rogue APs & peer scans',
                  },
                  {
                    key: 'dnsSinkhole' as const,
                    label: 'DNS Sinkhole + DoT Firewall',
                    sub: 'Drops C2 & tracker resolvers',
                  },
                ].map((ctrl) => {
                  const enabled = wifiBlocking[ctrl.key];
                  return (
                    <button
                      key={ctrl.key}
                      type="button"
                      onClick={() =>
                        setWifiBlocking((prev) => ({ ...prev, [ctrl.key]: !prev[ctrl.key] }))
                      }
                      className={`flex flex-col items-start gap-1 rounded-lg border px-4 py-3 text-left transition-colors cursor-pointer ${
                        enabled
                          ? 'border-emerald-500/50 bg-emerald-950/25 text-emerald-100'
                          : 'border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between gap-2 text-xs font-semibold">
                        <span>{ctrl.label}</span>
                        <span className={enabled ? 'text-emerald-400' : 'text-slate-500'}>
                          {enabled ? 'Active' : 'Off'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">{ctrl.sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-3">
                <h3 className="text-base font-semibold text-slate-100">
                  Wireless Attack Blocking Matrix
                </h3>
                <div className="space-y-3">
                  {wirelessThreats.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-4 space-y-1.5 ${
                        item.blocked
                          ? 'border-emerald-500/35 bg-emerald-950/15'
                          : 'border-rose-500/35 bg-rose-950/15'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-100">
                          {item.attack}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            item.blocked ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {item.blocked ? (
                            <ShieldCheck className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          {item.blocked ? 'BLOCKED' : 'EXPOSED'}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-sky-400">{item.protocol}</p>
                      <p className="text-xs text-slate-300 leading-relaxed">{item.outcome}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-100">
                    SSID &amp; DNS Sinkhole Firewall Tester
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Test how your active Wi-Fi blocking rules classify an SSID or egress hostname.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {presets.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setWifiTargetInput(sample)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        wifiTargetInput === sample
                          ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                          : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sample}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="wifi-target-input"
                    className="block text-xs font-medium text-slate-400 mb-1.5"
                  >
                    Target SSID or Egress Hostname
                  </label>
                  <input
                    id="wifi-target-input"
                    type="text"
                    value={wifiTargetInput}
                    onChange={(e) => setWifiTargetInput(sanitizePlainInput(e.target.value, 120))}
                    placeholder="Enter SSID (e.g. Cafe_Free_Guest) or domain..."
                    className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div
                  className={`rounded-lg border p-4 space-y-1.5 ${
                    policyAction === 'BLOCKED'
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : policyAction === 'WARN'
                      ? 'border-amber-500/40 bg-amber-950/20'
                      : policyReason.startsWith('CRITICAL') || policyReason.includes('OFF')
                      ? 'border-rose-500/40 bg-rose-950/20'
                      : 'border-emerald-500/40 bg-emerald-950/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className="text-slate-300">
                      Policy Verdict ({isDomainTarget ? 'DNS / Egress Rule' : '802.11 Association Rule'})
                    </span>
                    <span
                      className={
                        policyAction === 'BLOCKED'
                          ? 'text-emerald-400'
                          : policyAction === 'WARN'
                          ? 'text-amber-300'
                          : policyReason.includes('OFF')
                          ? 'text-rose-400'
                          : 'text-emerald-400'
                      }
                    >
                      {policyAction}
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{policyReason}</p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 text-xs text-slate-400 space-y-2.5">
                  <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-sky-400" />
                    Defense-in-Depth Principle
                  </p>
                  <p className="leading-relaxed">
                    Wi-Fi blocking operates across three boundaries: physical/MAC privacy
                    (randomization &amp; auto-join block), frame/access control (802.11w PMF +
                    802.1X WIDS), and DNS egress sinkholing.
                  </p>
                  {(onStudyLayer || onProbeLayerInSandbox) && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {onStudyLayer && (
                        <button
                          type="button"
                          onClick={() => onStudyLayer('network')}
                          className="rounded-md border border-slate-700 bg-[#111827] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Study Wi-Fi Modules
                        </button>
                      )}
                      {onProbeLayerInSandbox && (
                        <button
                          type="button"
                          onClick={() => onProbeLayerInSandbox('network')}
                          className="rounded-md border border-slate-700 bg-[#111827] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Test PMF in Sandbox
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 9: HSM Key Inspector */}
      {activeTab === 'hsm' && <HsmKeyInspector onStudyLayer={onStudyLayer} />}

      {/* TAB 10: Frida & Certificate Pinning Lab */}
      {activeTab === 'frida' && <FridaPinningBypassLab onStudyLayer={onStudyLayer} />}

      {/* TAB 11: Wi-Fi Timed Jamming & Breakdown Lab */}
      {activeTab === 'wifi-timer' && (
        <WifiJammingTimerLab onStudyLayer={() => onStudyLayer?.('network')} />
      )}
    </section>
  );
}
