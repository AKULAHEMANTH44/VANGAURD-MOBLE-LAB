import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Download,
  Fingerprint,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { sanitizePlainInput } from '../utils/security';

interface HsmKeyInspectorProps {
  onStudyLayer?: (layer: 'hardware' | 'storage' | 'auth') => void;
}

export default function HsmKeyInspector({ onStudyLayer }: HsmKeyInspectorProps) {
  const [platform, setPlatform] = useState<'android-keystore' | 'ios-enclave'>('android-keystore');
  const [keyType, setKeyType] = useState<'aes-256' | 'ecdsa-p256' | 'ed25519'>('aes-256');
  const [userAuthRequired, setUserAuthRequired] = useState<boolean>(true);
  const [strongBoxEnforced, setStrongBoxEnforced] = useState<boolean>(true);
  const [antiRollbackEnabled, setAntiRollbackEnabled] = useState<boolean>(true);
  const [keyAlias, setKeyAlias] = useState<string>('vanguard_secure_master_key_v1');
  const [exportedPem, setExportedPem] = useState<string | null>(null);

  // Simulated Hardware Key Derivation
  const keyDerivationReport = useMemo(() => {
    const isAndroid = platform === 'android-keystore';
    const storageLocation = isAndroid
      ? strongBoxEnforced
        ? 'StrongBox Dedicated Hardware Security Module (ARM TrustZone / ISO 17799 Level 4)'
        : 'Android Keymaster TEE (Trusted Execution Environment)'
      : 'Apple Secure Enclave Processor (SEP - dedicated co-processor with AES engine)';

    const keyAlgorithm =
      keyType === 'aes-256'
        ? 'AES-256-GCM (Hardware Bound Symmetric Cipher)'
        : keyType === 'ecdsa-p256'
        ? 'ECDSA secp256r1 (Hardware Asymmetric Signing Pair)'
        : 'Ed25519 (Edwards-curve Digital Signature Algorithm)';

    const entropySource = 'Hardware True Random Number Generator (TRNG - Silicon Thermal Noise)';
    const serialNumber = 'HSM-HW-9482-B7F1-4029';

    // Simulated attestation certificate chain
    const certChain = [
      `Certificate [Level 3 - Leaf Attestation Key]: CN=${keyAlias}, O=Vanguard Labs Mobile, HardwareBacked=${
        isAndroid ? (strongBoxEnforced ? 'StrongBox' : 'TEE') : 'SecureEnclave'
      }, UserAuth=${userAuthRequired}`,
      `Certificate [Level 2 - Manufacturer Root CA]: CN=${
        isAndroid ? 'Google Hardware Attestation Root CA' : 'Apple iPhone Secure Enclave CA'
      }, Valid=2026-2036`,
      `Certificate [Level 1 - Root Trust Anchor]: CN=Vanguard Root Silicon Trust Anchor, SHA256=e3b0c442...`,
    ];

    const securityLevelScore =
      (userAuthRequired ? 35 : 0) +
      (isAndroid ? (strongBoxEnforced ? 40 : 25) : 40) +
      (antiRollbackEnabled ? 25 : 10);

    const isFullyHardened = securityLevelScore >= 100;

    return {
      storageLocation,
      keyAlgorithm,
      entropySource,
      serialNumber,
      certChain,
      securityLevelScore,
      isFullyHardened,
    };
  }, [platform, keyType, userAuthRequired, strongBoxEnforced, antiRollbackEnabled, keyAlias]);

  const handleExportAttestation = () => {
    const pemContent = `-----BEGIN CERTIFICATE ATTESTATION CHAIN-----
Subject: CN=${keyAlias}
Platform: ${platform.toUpperCase()}
Storage: ${keyDerivationReport.storageLocation}
Algorithm: ${keyDerivationReport.keyAlgorithm}
SecurityScore: ${keyDerivationReport.securityLevelScore}/100
UserAuthBound: ${userAuthRequired ? 'True' : 'False'}
AntiRollback: ${antiRollbackEnabled ? 'True' : 'False'}
Serial: ${keyDerivationReport.serialNumber}
Signature: sha256_hardware_attested_ecdsa_sig_9f81a7b2
-----END CERTIFICATE ATTESTATION CHAIN-----`;
    setExportedPem(pemContent);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-sky-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Hardware Security Module (HSM) Key Storage &amp; Attestation Inspector
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Inspect silicon-isolated cryptographic key derivations across Android Keystore (StrongBox / TEE)
              and iOS Secure Enclave Processor (SEP) architectures.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold font-mono tabular-nums px-3 py-1 rounded-lg border ${
                keyDerivationReport.isFullyHardened
                  ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400'
                  : 'border-amber-500/40 bg-amber-950/20 text-amber-300'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Silicon Protection: {keyDerivationReport.securityLevelScore}% ({keyDerivationReport.isFullyHardened ? 'Fully Hardened' : 'Standard Hardened'})
            </span>
          </div>
        </div>

        {/* Platform & Key Type Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Target Mobile Architecture</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlatform('android-keystore')}
                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  platform === 'android-keystore'
                    ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                    : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-semibold">Android Keystore</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Keymaster TEE &amp; StrongBox</div>
              </button>

              <button
                type="button"
                onClick={() => setPlatform('ios-enclave')}
                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                  platform === 'ios-enclave'
                    ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                    : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-semibold">iOS Secure Enclave</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Apple SEP &amp; Keychain</div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Cryptographic Key Algorithm</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'aes-256' as const, label: 'AES-256 GCM' },
                { id: 'ecdsa-p256' as const, label: 'ECDSA P-256' },
                { id: 'ed25519' as const, label: 'Ed25519' },
              ].map((algo) => (
                <button
                  key={algo.id}
                  type="button"
                  onClick={() => setKeyType(algo.id)}
                  className={`rounded-lg border px-3 py-2.5 text-center text-xs font-medium transition-colors cursor-pointer ${
                    keyType === algo.id
                      ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                      : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {algo.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Security Feature Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {[
            {
              key: 'userAuthRequired',
              label: 'Biometric / PIN Auth Bound',
              active: userAuthRequired,
              toggle: () => setUserAuthRequired((prev) => !prev),
              desc: 'Requires hardware biometric match per key use',
            },
            {
              key: 'strongBoxEnforced',
              label: 'StrongBox / Dedicated Chip',
              active: strongBoxEnforced,
              toggle: () => setStrongBoxEnforced((prev) => !prev),
              desc: 'Enforces dedicated tamper-resistant hardware IC',
            },
            {
              key: 'antiRollback',
              label: 'Anti-Rollback Counter',
              active: antiRollbackEnabled,
              toggle: () => setAntiRollbackEnabled((prev) => !prev),
              desc: 'Prevents firmware rollback key cloning attacks',
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.toggle}
              className={`flex flex-col items-start gap-1 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                item.active
                  ? 'border-emerald-500/50 bg-emerald-950/20 text-emerald-100'
                  : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="w-full flex items-center justify-between gap-2 text-xs font-semibold">
                <span>{item.label}</span>
                <span className={item.active ? 'text-emerald-400' : 'text-slate-500'}>
                  {item.active ? 'Enforced' : 'Disabled'}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">{item.desc}</span>
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="key-alias-input" className="block text-xs font-medium text-slate-400 mb-1.5">
            Key Alias Identifier
          </label>
          <input
            id="key-alias-input"
            type="text"
            value={keyAlias}
            onChange={(e) => setKeyAlias(sanitizePlainInput(e.target.value, 64))}
            className="w-full rounded-lg border border-slate-800 bg-[#0B1120] px-3.5 py-2 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Analysis Output & Certificate Chain */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-100">
              Hardware Storage &amp; Derivation Diagnostics
            </h3>
            <span className="text-xs font-mono text-sky-400">TRNG Active</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">STORAGE LOCATION / SILICON TEE:</span>
              <span className="text-slate-200 font-semibold">{keyDerivationReport.storageLocation}</span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">CRYPTOGRAPHIC CIPHER &amp; CURVE:</span>
              <span className="text-sky-300">{keyDerivationReport.keyAlgorithm}</span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">ENTROPY &amp; HARDWARE SEED:</span>
              <span className="text-emerald-400">{keyDerivationReport.entropySource}</span>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-3.5 space-y-1">
              <span className="text-slate-500 block">HARDWARE SERIAL &amp; CHIP UID:</span>
              <span className="text-slate-300">{keyDerivationReport.serialNumber}</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleExportAttestation}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export Attestation Certificate Chain (PEM)
            </button>
          </div>

          {exportedPem && (
            <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Exported Certificate Attestation PEM</span>
                <span className="text-emerald-400 font-mono">Verified OK</span>
              </div>
              <pre className="text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap">
                {exportedPem}
              </pre>
            </div>
          )}
        </div>

        <div className="xl:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Certificate Attestation Chain Validation
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Cryptographic proof verifying that the key pair was generated inside tamper-resistant hardware and cannot be extracted.
            </p>
          </div>

          <div className="space-y-2.5">
            {keyDerivationReport.certChain.map((cert, idx) => (
              <div key={idx} className="rounded-lg border border-slate-800 bg-[#0B1120] p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Chain Link #{3 - idx} Verified
                </div>
                <p className="text-[11px] font-mono text-slate-300 leading-relaxed">{cert}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs text-slate-400 space-y-2">
            <p className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-sky-400" />
              Hardware Key Protection Guarantee
            </p>
            <p className="leading-relaxed">
              Hardware-backed keys generated in StrongBox or Secure Enclave remain inside protected silicon storage even if the device operating system kernel is fully compromised.
            </p>
            {onStudyLayer && (
              <button
                type="button"
                onClick={() => onStudyLayer('hardware')}
                className="mt-2 rounded-md border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
              >
                Study Hardware Security Modules
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
