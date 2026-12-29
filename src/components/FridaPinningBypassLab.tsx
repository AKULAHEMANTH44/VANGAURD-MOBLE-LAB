import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  Lock,
  Play,
  RefreshCw,
   ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { sanitizePlainInput } from '../utils/security';

interface FridaPinningBypassLabProps {
  onStudyLayer?: (layer: 'app' | 'auth' | 'bridge') => void;
}

export default function FridaPinningBypassLab({ onStudyLayer }: FridaPinningBypassLabProps) {
  const [targetApp, setTargetApp] = useState<'banking' | 'crypto' | 'mdm'>('banking');
  const [selectedScript, setSelectedScript] = useState<'pinning' | 'root' | 'keystore' | 'crypto-dump'>('pinning');
  const [raspEnabled, setRaspEnabled] = useState<boolean>(true);
  const [obfuscationEnabled, setObfuscationEnabled] = useState<boolean>(true);
  const [isInjecting, setIsInjecting] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    '[*] Vanguard Lab Frida Instrumentation Server ready (frida-server v16.2.5 - x86_64)',
    '[*] Waiting for spawn or attach to target package: com.vanguard.secureapp...',
  ]);

  const appDetails = useMemo(() => {
    switch (targetApp) {
      case 'banking':
        return {
          name: 'Vanguard Secure Mobile Bank',
          pkg: 'com.vanguard.mobilebank',
          pinningType: 'OkHttp CertificatePinner + Custom TrustManager',
          risk: 'High Value Financial Target',
        };
      case 'crypto':
        return {
          name: 'VaultX Web3 Hardware Wallet',
          pkg: 'org.vaultx.wallet',
          pinningType: 'Strict SSLPinning with Native BoringSSL Check',
          risk: 'Seed Phrase / Private Key Target',
        };
      case 'mdm':
        return {
          name: 'Enterprise Fleet MDM Agent',
          pkg: 'com.enterprise.mdmclient',
          pinningType: 'Enterprise Root CA Pinning & SafetyNet Attest',
          risk: 'Device Management & Corporate Perimeter',
        };
    }
  }, [targetApp]);

  const handleRunInjection = () => {
    setIsInjecting(true);
    const timestamp = new Date().toLocaleTimeString();
    const scriptLabel =
      selectedScript === 'pinning'
        ? 'SSL/TLS Certificate Pinning Bypass (OkHttp3 & TrustManager)'
        : selectedScript === 'root'
        ? 'Root Detection Bypass (Magisk / Su binary / Test-Keys hiding)'
        : selectedScript === 'keystore'
        ? 'Android Keystore Memory Dump (AES/RSA key derivation inspection)'
        : 'AES/Crypto Parameter Interception (Plaintext payload dumper)';

    let logs = [
      `[${timestamp}] [+] Spawning target package "${appDetails.pkg}" with Frida Gadget...`,
      `[${timestamp}] [+] Injecting script: "${scriptLabel}"`,
    ];

    if (raspEnabled) {
      logs.push(
        `[${timestamp}] [!] RASP (Runtime Application Self-Protection) triggered anti-debug heartbeat check!`,
        `[${timestamp}] [!] Frida gadget signature detected in memory space (/proc/self/maps).`,
        `[${timestamp}] [X] PROCESS TERMINATED BY RASP: Exit code 9 (Debugger/Hook detected).`
      );
    } else {
      logs.push(
        `[${timestamp}] [+] Frida interceptor successfully attached to ART (Android Runtime) methods.`,
        `[${timestamp}] [+] Hooked: javax.net.ssl.HttpsURLConnection.getDefaultSSLSocketFactory()`,
        `[${timestamp}] [+] Hooked: okhttp3.CertificatePinner.check(String, List)`,
        `[${timestamp}] [✓] BYPASS SUCCESSFUL: Certificate validation chain bypassed. HTTPS traffic decrypted in Burp/Mitmproxy.`
      );
      if (selectedScript === 'keystore') {
        logs.push(
          `[${timestamp}] [+] Dumped active master key bytes: 0x9f82b7... (AES-256 decrypted in RAM)`,
          `[${timestamp}] [✓] WARNING: Root access combined with lack of StrongBox binding allowed memory extraction.`
        );
      }
    }

    setTimeout(() => {
      setConsoleLogs(logs);
      setIsInjecting(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Code2 className="h-5 w-5 text-sky-400" />
              <h3 className="text-base font-semibold text-slate-100">
                Frida Dynamic Instrumentation &amp; TLS Certificate Pinning Bypass Lab
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Simulate runtime method hooking, SSL pinning bypasses, root detection evasion, and RASP defense countermeasures.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold font-mono tabular-nums px-3 py-1 rounded-lg border ${
                raspEnabled
                  ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400'
                  : 'border-rose-500/40 bg-rose-950/20 text-rose-400'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              RASP Protection: {raspEnabled ? 'Active (Blocks Hooks)' : 'Disabled (Vulnerable)'}
            </span>
          </div>
        </div>

        {/* Target App & Script Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Target Application</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'banking' as const, label: 'Mobile Bank' },
                { id: 'crypto' as const, label: 'Crypto Wallet' },
                { id: 'mdm' as const, label: 'Enterprise MDM' },
              ].map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setTargetApp(app.id)}
                  className={`rounded-lg border px-3 py-2.5 text-center text-xs font-medium transition-colors cursor-pointer ${
                    targetApp === app.id
                      ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                      : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {app.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">Frida Hooking Script</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'pinning' as const, label: 'SSL Pinning Bypass' },
                { id: 'root' as const, label: 'Root Detection Bypass' },
                { id: 'keystore' as const, label: 'Keystore / RAM Dump' },
                { id: 'crypto-dump' as const, label: 'Payload Interceptor' },
              ].map((scr) => (
                <button
                  key={scr.id}
                  type="button"
                  onClick={() => setSelectedScript(scr.id)}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                    selectedScript === scr.id
                      ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                      : 'border-slate-800 bg-[#0B1120] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {scr.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Defense Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            {
              key: 'rasp',
              label: 'RASP Anti-Debug & Hook Detection',
              active: raspEnabled,
              toggle: () => setRaspEnabled((prev) => !prev),
              desc: 'Terminates app if frida-server or debugger is detected',
            },
            {
              key: 'obfuscation',
              label: 'Dexguard / ProGuard Class Obfuscation',
              active: obfuscationEnabled,
              toggle: () => setObfuscationEnabled((prev) => !prev),
              desc: 'Renames class and method names to hinder script writing',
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
                  {item.active ? 'Active' : 'Off'}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">{item.desc}</span>
            </button>
          ))}
        </div>

        <div className="pt-2 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Target: <span className="font-semibold text-slate-200">{appDetails.name}</span> ({appDetails.pinningType})
          </div>
          <button
            type="button"
            onClick={handleRunInjection}
            disabled={isInjecting}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isInjecting ? 'Injecting Frida Script...' : 'Run Frida Script Injection'}
          </button>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-sky-400" />
            <h3 className="text-base font-semibold text-slate-100">Frida Instrumentation Console Output</h3>
          </div>
          <button
            type="button"
            onClick={() => setConsoleLogs(['[*] Console cleared. Ready for next injection.'])}
            className="rounded-md border border-slate-700 bg-[#0B1120] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
          >
            Clear Log
          </button>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 font-mono text-xs space-y-1.5 max-h-72 overflow-y-auto">
          {consoleLogs.map((log, idx) => (
            <div
              key={idx}
              className={
                log.includes('[✓]') || log.includes('[+]')
                  ? 'text-emerald-400'
                  : log.includes('[!]') || log.includes('[X]') || log.includes('WARNING')
                  ? 'text-amber-300'
                  : 'text-slate-300'
              }
            >
              {log}
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-4 text-xs text-slate-400 space-y-2">
          <p className="font-semibold text-slate-200 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-sky-400" />
            Remediation &amp; Defense Best Practice
          </p>
          <p className="leading-relaxed">
            Relying solely on software SSL pinning is insufficient against Frida instrumentation. Secure applications must implement RASP integrity checks, native root detection, and certificate pinning combined with hardware-backed key attestation.
          </p>
          {onStudyLayer && (
            <button
              type="button"
              onClick={() => onStudyLayer('app')}
              className="mt-2 rounded-md border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              Study App-Layer Security &amp; Frida Defense
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
