import { useState } from 'react';
import { Shield, Lock, Bell, Globe } from 'lucide-react';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    require2FA: true,
    sessionTimeout: '30',
    loginAlerts: true,
    auditLogging: true,
    passwordExpiry: '90',
    maxLoginAttempts: '5',
  });

  function toggle(key) { setSettings(s => ({ ...s, [key]: !s[key] })); }

  return (
    <>
      <div>
        <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Security Settings</h1>
        <p className="font-jakarta text-sm text-[#484554] mt-1">Configure system security and access policies</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          {
            icon: Shield, title: 'Authentication', items: [
              { key: 'require2FA', label: 'Require 2FA for all users', desc: 'Force two-factor authentication system-wide.' },
              { key: 'loginAlerts', label: 'Login anomaly alerts', desc: 'Notify admins of suspicious login attempts.' },
            ]
          },
          {
            icon: Lock, title: 'Session & Access', items: [
              { key: 'auditLogging', label: 'Audit logging', desc: 'Log all administrative actions for compliance.' },
            ]
          },
        ].map(({ icon: Icon, title, items }) => (
          <div key={title} className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#EAE4FF] flex items-center justify-center"><Icon size={16} className="text-[#6D4AFE]" /></span>
              <h2 className="font-jakarta font-semibold text-[#1C1A23]">{title}</h2>
            </div>
            <div className="flex flex-col gap-4">
              {items.map(({ key, label, desc }) => (
                <div key={key} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-jakarta text-sm font-semibold text-[#1C1A23]">{label}</p>
                    <p className="font-jakarta text-xs text-[#484554] mt-0.5">{desc}</p>
                  </div>
                  <button
                    onClick={() => toggle(key)}
                    className={`relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 ${settings[key] ? 'bg-[#6D4AFE]' : 'bg-[#DCD6E8]'}`}
                    aria-checked={settings[key]}
                    role="switch"
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${settings[key] ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="bg-white rounded-xl adm-soft-card-shadow p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#EAE4FF] flex items-center justify-center"><Globe size={16} className="text-[#6D4AFE]" /></span>
            <h2 className="font-jakarta font-semibold text-[#1C1A23]">Policy Configuration</h2>
          </div>
          <div className="flex flex-col gap-4">
            {[
              ['Session Timeout (minutes)', 'sessionTimeout'],
              ['Password Expiry (days)', 'passwordExpiry'],
              ['Max Login Attempts', 'maxLoginAttempts'],
            ].map(([label, key]) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">{label}</span>
                <input type="number" value={settings[key]} onChange={e => setSettings(s => ({ ...s, [key]: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE] w-32" />
              </label>
            ))}
          </div>
        </div>

        <div className="bg-[#1E1844] rounded-xl p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#6D4AFE] flex items-center justify-center"><Bell size={16} className="text-white" /></span>
            <h2 className="font-jakarta font-semibold text-white">Security Score</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-24 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#ffffff20" strokeWidth="10" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="#A78BFA" strokeWidth="10" strokeDasharray={`${(94 / 100) * 251.2} 251.2`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-jakarta font-bold text-2xl text-white">94</span>
                <span className="font-jakarta text-[10px] text-white/60">/ 100</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {[['2FA Enabled', true], ['Audit Logging', true], ['Session Timeout', true], ['Password Policy', false]].map(([item, ok]) => (
                <div key={item} className="flex items-center gap-2">
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${ok ? 'bg-[#16A34A]' : 'bg-[#DC2626]'} text-white`}>{ok ? '✓' : '✗'}</span>
                  <span className="font-jakarta text-xs text-white/80">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <button className="w-full py-2.5 rounded-lg bg-[#6D4AFE] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">Save Security Settings</button>
        </div>
      </div>
    </>
  );
}
