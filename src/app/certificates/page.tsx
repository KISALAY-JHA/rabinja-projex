'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, ChevronLeft, Lock, Sparkles, Trophy, Users } from 'lucide-react';
import { getStoredUser, setStoredUser, type AuthUser } from '@/lib/api-client';
import { FAKE_GOOGLE_ACCOUNTS, getCertificateForUser } from '@/lib/fake-google-auth';
import { FakeGoogleAccountPicker } from '@/components/auth/FakeGoogleAccountPicker';
import { CertificatePreview } from '@/components/certificates/CertificatePreview';

export default function CertificatesPage() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    sync();
    window.addEventListener('rabinja-auth-change', sync);
    return () => window.removeEventListener('rabinja-auth-change', sync);
  }, []);

  const certificate = getCertificateForUser(user);

  return (
    <div className="min-h-screen bg-black text-white pb-24 pt-4 sm:pt-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Breadcrumb */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={14} /> Back to Rabinjathon Events
          </Link>
          <Link
            href="/explore"
            className="text-xs font-mono text-zinc-400 hover:text-cyan-300 transition-colors"
          >
            View Showcase & Winners →
          </Link>
        </div>

        {/* Hero Header */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#060B18] via-zinc-950 to-black border border-cyan-500/30 shadow-[0_0_40px_rgba(0,212,255,0.12)]">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono font-bold text-amber-300 uppercase tracking-wider mb-3">
            <Award size={12} />
            <span>RABINJATHON: PRIME EDITION 1.0 // CERTIFICATE PORTAL</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white mb-2">
            Download Your Official Certificate
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
            Browsing projects, events, and winners is open to everyone. Sign in with your Google Account (test with Account 1, Account 2, or Account 3 below) to unlock and download the certificate tied to that account.
          </p>
        </div>

        {/* Account Switcher Bar (Always visible so user can test Account 1, 2, 3 easily) */}
        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-300">
              <Users size={14} className="text-cyan-400" />
              <span>Quick Switch Google Test Account (Each Account = Different Certificate):</span>
            </div>
            {user && (
              <span className="text-[11px] font-mono text-emerald-400">
                Active: <strong>{user.accountLabel || user.displayName}</strong> ({user.email || user.phone})
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {FAKE_GOOGLE_ACCOUNTS.map((preset) => {
              const isActive = user?.id === preset.user.id;
              return (
                <button
                  key={preset.user.id}
                  type="button"
                  onClick={() => setStoredUser(preset.user)}
                  className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                    isActive
                      ? 'bg-cyan-950/50 border-cyan-400 text-white shadow-[0_0_15px_rgba(0,212,255,0.25)]'
                      : 'bg-black border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-bold text-white">
                      {preset.accountLabel}: {preset.user.displayName}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400 truncate">
                      {preset.certificate.rankLabel}
                    </div>
                  </div>
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                      isActive
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    {isActive ? 'Selected' : 'Switch'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Certificate Area (Auth-Gated for Download) */}
        {!user || !certificate ? (
          <div className="p-6 sm:p-8 rounded-3xl bg-[#05070E] border-2 border-cyan-500/40 shadow-[0_0_50px_rgba(0,212,255,0.18)] space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
                <Lock size={20} />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Sign Up / Sign In Required to Download Certificate
                </h2>
                <p className="text-xs text-zinc-400">
                  Pick Account 1 (Winner), Account 2 (Runner-Up), or Account 3 (Participant) to preview and download its certificate.
                </p>
              </div>
            </div>

            <FakeGoogleAccountPicker reason="claim and download your Rabinjathon certificate" />
          </div>
        ) : (
          <CertificatePreview certificate={certificate} />
        )}

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold">
              <Trophy size={14} />
              <span>Account 1 → Winner</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Receives the 1st Place Winner certificate for <strong>AetherGrid Mesh</strong> (Team AetherGrid).
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="flex items-center gap-1.5 text-cyan-400 font-mono font-bold">
              <Sparkles size={14} />
              <span>Account 2 → Runner-Up</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Receives the 2nd Place Runner-Up certificate for <strong>MediPulse Edge</strong> (Team MediPulse).
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-400 font-mono font-bold">
              <Award size={14} />
              <span>Account 3 → Participant</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Receives the Official Participation certificate for <strong>SolarSense Microgrid</strong> (Team SolarSense).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
