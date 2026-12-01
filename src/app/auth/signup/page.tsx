'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, Award } from 'lucide-react';
import { FakeGoogleAccountPicker } from '@/components/auth/FakeGoogleAccountPicker';

export default function SignUpPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-black bg-grid py-12 px-4 relative overflow-x-hidden">
      <div className="glow-orb w-96 h-96 bg-cyan-500 -top-20 left-1/2 -translate-x-1/2 opacity-10 fixed" />
      <div className="glow-orb w-72 h-72 bg-blue-600 bottom-20 right-10 opacity-10 fixed" />

      <div className="w-full max-w-md relative z-10 space-y-4">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-white transition-colors uppercase tracking-wider"
        >
          <ChevronLeft size={16} /> [ Back to Public Showcase ]
        </Link>

        <div className="card p-6 sm:p-8 bg-[#05070E] border border-cyan-500/30 shadow-[0_0_50px_rgba(0,212,255,0.15)] rounded-2xl space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-cyan-400/40 bg-black shrink-0">
                <img src="/logo.png" alt="RABINJA" className="w-full h-full object-cover" />
              </div>
              <span className="font-display font-bold text-white text-base">
                RABINJA <span className="text-cyan-400">: Projex</span>
              </span>
            </Link>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 font-bold">
              INSTANT ACCESS
            </span>
          </div>

          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 mb-1 font-bold">
              {'// ACCOUNT ACCESS'}
            </div>
            <h1 className="font-display text-2xl font-extrabold text-white">
              Choose Google Account
            </h1>
            <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed">
              No phone verification needed right now. Choose Account 1, 2, or 3 (or enter any custom name) to unlock voting, comments, discussions, and certificate downloads.
            </p>
          </div>

          <FakeGoogleAccountPicker
            reason="claim certificates, vote, comment, and join discussions"
            onSuccess={() => router.push('/certificates')}
          />

          <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Award size={13} className="text-amber-400" />
              <span>Certificate Download Ready</span>
            </span>
            <Link href="/certificates" className="text-cyan-400 hover:underline font-bold">
              Go to Certificates →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
