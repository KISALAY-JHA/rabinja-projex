'use client';

import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, LogOut, Plus, ShieldCheck, UserCheck } from 'lucide-react';
import { FAKE_GOOGLE_ACCOUNTS, type FakeGoogleAccountPreset } from '@/lib/fake-google-auth';
import { clearStoredUser, getStoredUser, setStoredUser, type AuthUser } from '@/lib/api-client';

interface FakeGoogleAccountPickerProps {
  reason?: string | null;
  onSuccess?: (user: AuthUser) => void;
  compact?: boolean;
}

function GoogleLogoSvg() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

const ACCENT_CLASSES: Record<FakeGoogleAccountPreset['accentColor'], string> = {
  amber: 'border-amber-500/40 hover:border-amber-400 bg-amber-950/20',
  cyan: 'border-cyan-500/40 hover:border-cyan-400 bg-cyan-950/20',
  emerald: 'border-emerald-500/40 hover:border-emerald-400 bg-emerald-950/20',
};

const BADGE_CLASSES: Record<FakeGoogleAccountPreset['accentColor'], string> = {
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
};

export function FakeGoogleAccountPicker({ reason, onSuccess, compact = false }: FakeGoogleAccountPickerProps) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [customTeam, setCustomTeam] = useState('');

  useEffect(() => {
    const sync = () => setCurrentUser(getStoredUser());
    sync();
    window.addEventListener('rabinja-auth-change', sync);
    return () => window.removeEventListener('rabinja-auth-change', sync);
  }, []);

  const handleSelectPreset = (preset: FakeGoogleAccountPreset) => {
    setStoredUser(preset.user);
    setCurrentUser(preset.user);
    onSuccess?.(preset.user);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customName.trim();
    if (!cleanName) return;
    const cleanEmail =
      customEmail.trim() || `${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '.')}@gmail.com`;
    const handle = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 18) || 'builder';

    const customUser: AuthUser = {
      id: `google_custom_${Date.now()}`,
      phone: cleanEmail,
      email: cleanEmail,
      displayName: cleanName,
      username: `${handle}_${Math.floor(10 + Math.random() * 89)}`,
      teamName: customTeam.trim() || null,
      role: 'user',
      isVerified: true,
      provider: 'google-demo',
      accountLabel: 'Custom Account',
      avatarColor: 'from-purple-500 to-indigo-600',
    };

    setStoredUser(customUser);
    setCurrentUser(customUser);
    setShowCustomForm(false);
    setCustomName('');
    setCustomEmail('');
    setCustomTeam('');
    onSuccess?.(customUser);
  };

  const handleSignOut = () => {
    clearStoredUser();
    setCurrentUser(null);
  };

  return (
    <div className="space-y-4 text-left">
      {/* Header badge */}
      <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shrink-0">
          <GoogleLogoSvg />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-white">Continue with Google (Test Accounts)</span>
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase font-bold">
              NO PHONE REQUIRED
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
            {reason
              ? `Sign in to ${reason}. Pick Account 1, 2, or 3 below — each account receives a different Rabinjathon certificate.`
              : 'Pick Account 1, 2, or 3 for instant 1-tap access. Each account holds a different Rabinjathon certificate.'}
          </p>
        </div>
      </div>

      {/* Preset Accounts 1, 2, 3 */}
      <div className="space-y-2.5">
        {FAKE_GOOGLE_ACCOUNTS.map((preset) => {
          const isActive = currentUser?.id === preset.user.id;
          return (
            <button
              key={preset.user.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`w-full p-3.5 rounded-2xl border transition-all text-left flex items-center justify-between gap-3 active:scale-[0.99] ${
                isActive
                  ? 'border-emerald-400 bg-emerald-950/30 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                  : ACCENT_CLASSES[preset.accentColor]
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full bg-gradient-to-tr ${preset.user.avatarColor} flex items-center justify-center font-display font-bold text-white text-sm shrink-0 border border-white/20`}
                >
                  {preset.accountNumber}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-white uppercase">
                      {preset.accountLabel}
                    </span>
                    <span className="text-xs font-semibold text-zinc-200 truncate">
                      • {preset.user.displayName}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400 truncate">
                    {preset.user.email} • {preset.user.teamName}
                  </div>
                  {!compact && (
                    <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full border bg-black/50 text-zinc-200 border-zinc-700">
                      <Award size={10} className="text-amber-400" />
                      <span>Cert: {preset.certificate.rankLabel}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex flex-col items-end gap-1">
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    BADGE_CLASSES[preset.accentColor]
                  }`}
                >
                  {preset.badgeText}
                </span>
                <span className="text-[10px] font-mono text-cyan-300 flex items-center gap-1">
                  {isActive ? (
                    <>
                      <CheckCircle2 size={11} className="text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Active</span>
                    </>
                  ) : (
                    <span>Use Account →</span>
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Quick Google Account */}
      <div className="pt-1">
        {!showCustomForm ? (
          <button
            type="button"
            onClick={() => setShowCustomForm(true)}
            className="w-full py-2 px-3 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-mono flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus size={13} />
            <span>Use Another Name / Custom Google Demo Account</span>
          </button>
        ) : (
          <form
            onSubmit={handleCustomSubmit}
            className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2.5 text-xs font-mono"
          >
            <div className="flex items-center justify-between">
              <span className="text-cyan-400 font-bold uppercase text-[10px]">
                Quick Custom Google Sign-In
              </span>
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="text-zinc-500 hover:text-white text-[10px]"
              >
                Cancel
              </button>
            </div>
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Your Name (e.g. Kisalay Jha)"
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="Email (optional)"
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
              />
              <input
                type="text"
                value={customTeam}
                onChange={(e) => setCustomTeam(e.target.value)}
                placeholder="Team Name (optional)"
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button type="submit" className="btn btn-primary w-full justify-center py-2 text-xs font-bold">
              <UserCheck size={14} />
              <span>Sign In Instantly</span>
            </button>
          </form>
        )}
      </div>

      {/* Current Session Sign-Out if signed in */}
      {currentUser && (
        <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono">
          <span className="text-zinc-400 flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-emerald-400" />
            Signed in as <strong className="text-white">{currentUser.displayName}</strong>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-rose-400 hover:text-rose-300 flex items-center gap-1"
          >
            <LogOut size={12} />
            <span>Sign Out (Browse Publicly)</span>
          </button>
        </div>
      )}
    </div>
  );
}
