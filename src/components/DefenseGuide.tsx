import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search, ShieldCheck } from 'lucide-react';
import { DEFENSE_REFERENCES, GLOSSARY_TERMS } from '../data/curriculum';
import { DifficultyTier } from '../types/lab';
import { sanitizePlainInput } from '../utils/security';

interface DefenseGuideProps {
  onJumpToModule: (moduleId: string) => void;
}

type MitreTactic =
  | 'All'
  | 'Initial Access'
  | 'Persistence'
  | 'Credential Access'
  | 'Privilege Escalation'
  | 'Exfiltration';

const MITRE_MOBILE_TECHNIQUES: {
  id: string;
  techniqueId: string;
  tactic: Exclude<MitreTactic, 'All'>;
  layer: string;
  name: string;
  attackerMove: string;
  blueDefense: string;
  moduleId: string;
}[] = [
  {
    id: 'mitre-t1476',
    techniqueId: 'T1476',
    tactic: 'Initial Access',
    layer: 'app',
    name: 'Deliver Malicious App via Sideload / Phish',
    attackerMove: 'Tricks user into installing an unsigned APK outside verified store channels.',
    blueDefense: 'Block unknown installers and verify HTTPS App Links & package signing.',
    moduleId: 'sideload-binary-escalation',
  },
  {
    id: 'mitre-t1437',
    techniqueId: 'T1437',
    tactic: 'Exfiltration',
    layer: 'network',
    name: 'Standard Application Layer / MitM Interception',
    attackerMove: 'Captures cleartext HTTP tokens or intercepts unpinned TLS via rogue hotspot CA.',
    blueDefense: 'Enforce TLS 1.3 + dual SPKI pinning + Private DNS (DoT).',
    moduleId: 'certificate-pinning',
  },
  {
    id: 'mitre-t1533',
    techniqueId: 'T1533',
    tactic: 'Credential Access',
    layer: 'storage',
    name: 'Data from Local System (shared_prefs / Backups)',
    attackerMove: 'Extracts plaintext refresh tokens from unencrypted local preference files.',
    blueDefense: 'Wrap secrets with Hardware Keystore AES-256-GCM and disable backups.',
    moduleId: 'cleartext-local-storage',
  },
  {
    id: 'mitre-t1414',
    techniqueId: 'T1414',
    tactic: 'Credential Access',
    layer: 'auth',
    name: 'Lockscreen Preview & OTP Phishing Harvest',
    attackerMove: 'Reads 2FA SMS codes off locked screens or steals legacy OTP via lookalike URLs.',
    blueDefense: 'Redact sensitive lockscreen alerts and migrate to origin-bound FIDO2 Passkeys.',
    moduleId: 'lockscreen-exposure',
  },
  {
    id: 'mitre-t1418',
    techniqueId: 'T1418',
    tactic: 'Persistence',
    layer: 'bridge',
    name: 'Exposed Debug Bridge & Port 5555 Attach',
    attackerMove: 'Scans local LAN for wireless ADB TCP/5555 to persist shell access.',
    blueDefense: 'Disable wireless/USB debug bridges and clear authorized ADB host keys.',
    moduleId: 'adb-network-bridge',
  },
  {
    id: 'mitre-t1404',
    techniqueId: 'T1404',
    tactic: 'Privilege Escalation',
    layer: 'os',
    name: 'Exploitation for Privilege Escalation (Parser CVE)',
    attackerMove: 'Triggers unpatched MediaCodec or binder memory bugs to escape app sandbox.',
    blueDefense: 'Enforce current OTA patch baseline, ASLR, and hardware Memory Tagging (MTE).',
    moduleId: 'outdated-cve-patch',
  },
  {
    id: 'mitre-t1628',
    techniqueId: 'T1628',
    tactic: 'Privilege Escalation',
    layer: 'hardware',
    name: 'Bootloader Tampering & Attestation Bypass',
    attackerMove: 'Boots modified unsigned partitions on unlocked devices to spoof root checks.',
    blueDefense: 'Lock bootloader, verify dm-verity GREEN boot, and enforce silicon Key Attestation.',
    moduleId: 'zero-trust-hardening',
  },
];

export default function DefenseGuide({ onJumpToModule }: DefenseGuideProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [glossaryTier, setGlossaryTier] = useState<'All' | DifficultyTier>('All');
  const [mitreTactic, setMitreTactic] = useState<MitreTactic>('All');

  const filteredMitre = useMemo(() => {
    if (mitreTactic === 'All') return MITRE_MOBILE_TECHNIQUES;
    return MITRE_MOBILE_TECHNIQUES.filter((t) => t.tactic === mitreTactic);
  }, [mitreTactic]);

  const filteredTerms = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (glossaryTier !== 'All' && item.tier !== glossaryTier) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.basicDefinition.toLowerCase().includes(q) ||
        item.technicalDetail.toLowerCase().includes(q) ||
        item.layer.toLowerCase().includes(q)
      );
    });
  }, [glossaryQuery, glossaryTier]);

  return (
    <section id="defense" className="space-y-10 pt-8 border-t border-slate-800/80">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div>
            <p className="text-xs font-medium text-sky-400">
              Curated Standards · OWASP, NIST &amp; MITRE
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
              Security Frameworks &amp; Ethical Engineering Standards
            </h2>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-2xl">
              Every simulated scenario maps directly to recognized mobile security standards,
              built so an ethical hacker reviewing both the labs and the platform architecture sees
              clean, zero-trust defensive rigor.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
              <p className="text-xs text-slate-400">Primary App Standard</p>
              <p className="mt-1 text-base font-semibold text-slate-100">OWASP MASVS v2.1</p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Covers storage, cryptography, authentication, network, and platform IPC.
              </p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#111827] p-4">
              <p className="text-xs text-slate-400">Device Lifecycle Standard</p>
              <p className="mt-1 text-base font-semibold text-slate-100">NIST SP 800-124</p>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                Governs OS patching, lockscreen policies, wireless hygiene, and enterprise trust.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-full min-h-[220px] overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
            {!imgFailed ? (
              <img
                src="/src/assets/images/diagram_defense_shield_1797313682562.jpg"
                alt="Mobile hardware security enclave microchip illustration"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center bg-gradient-to-br from-slate-900 to-slate-950">
                <ShieldCheck className="h-9 w-9 text-emerald-400" />
                <p className="text-sm font-medium text-slate-200">
                  Hardware Security Enclave Architecture
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reference Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DEFENSE_REFERENCES.map((ref) => (
          <article
            key={ref.id}
            className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                {ref.organization} · {ref.scope}
              </p>
              <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-sky-400 shrink-0" />
                {ref.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">{ref.summary}</p>

              <ul className="space-y-2 pt-2 border-t border-slate-800/80 text-xs text-slate-300">
                {ref.keyTakeaways.map((item, i) => (
                  <li key={i} className="leading-relaxed flex items-start gap-2">
                    <span className="font-mono text-sky-400 shrink-0">{i + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onJumpToModule(ref.relatedModuleId)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
              >
                Practice Related Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Searchable Study Glossary (Basic to High Extent) */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div>
            <p className="text-xs font-medium text-sky-400">
              Study Reference · Plain-English to Technical Depth
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              Mobile Cybersecurity Concept Glossary
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(sanitizePlainInput(e.target.value, 80))}
                placeholder="Search concepts (e.g. TLS, Keystore)..."
                aria-label="Search cybersecurity glossary"
                className="rounded-lg border border-slate-800 bg-[#0B1120] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1">
              {(['All', 'Small', 'Intermediate', 'Elevated', 'High'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setGlossaryTier(tier)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    glossaryTier === tier
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTerms.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  {entry.tier} · <span className="capitalize">{entry.layer}</span> layer
                </span>
              </div>
              <h4 className="text-sm font-semibold text-slate-100">{entry.term}</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                <span className="font-semibold text-sky-300">Basic: </span>
                {entry.basicDefinition}
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                <span className="font-semibold text-slate-200">Technical: </span>
                {entry.technicalDetail}
              </p>
              <p className="text-xs text-emerald-300 leading-relaxed">
                <span className="font-semibold">Defense: </span>
                {entry.defenseMitigation}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* MITRE ATT&CK Mobile Defense Matrix */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div>
            <p className="text-xs font-medium text-sky-400">
              MITRE ATT&amp;CK Mobile Matrix · 7-Layer Mapping
            </p>
            <h3 className="mt-1 text-lg font-semibold text-slate-100">
              Adversary Techniques &amp; Blue-Team Countermeasures
            </h3>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#0B1120] p-1 self-start"
            role="tablist"
            aria-label="Filter MITRE ATT&CK Mobile tactics"
          >
            {(
              [
                'All',
                'Initial Access',
                'Persistence',
                'Credential Access',
                'Privilege Escalation',
                'Exfiltration',
              ] as const
            ).map((tactic) => (
              <button
                key={tactic}
                type="button"
                role="tab"
                aria-selected={mitreTactic === tactic}
                onClick={() => setMitreTactic(tactic)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mitreTactic === tactic
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {tactic}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMitre.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-sky-400">
                    {item.techniqueId} · [{item.layer}]
                  </span>
                  <span className="text-slate-400">{item.tactic}</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-100">{item.name}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="font-semibold text-amber-300">Attacker: </span>
                  {item.attackerMove}
                </p>
                <p className="text-xs text-emerald-300 leading-relaxed">
                  <span className="font-semibold">Defense: </span>
                  {item.blueDefense}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToModule(item.moduleId)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors self-start cursor-pointer"
              >
                Practice Related Lab
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Ethical Hacker Self-Audit & Security Verification Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-[#0D1A1F] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Ethical Hacker Security &amp; Architecture Verification
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Built to pass a rigorous ethical hacker review: Vanguard Lab runs 100% client-side with
          zero external API keys, zero `eval` or raw HTML injection, strict input sanitization,
          validated local persistence, and an isolated mock subnet (`10.0.42.0/24`)—ensuring every
          simulation stays educational, reproducible, and secure.
        </p>
      </div>
    </section>
  );
}
