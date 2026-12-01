'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { FakeGoogleAccountPicker } from './FakeGoogleAccountPicker';

export function FakeGoogleAuthModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent<{ reason?: string | null }>;
      setReason(customEvent.detail?.reason || null);
      setIsOpen(true);
    };

    window.addEventListener('rabinja-open-auth-modal', handleOpen);
    return () => window.removeEventListener('rabinja-open-auth-modal', handleOpen);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9995] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md bg-[#05070E] border-2 border-cyan-500/50 rounded-3xl p-5 sm:p-6 shadow-[0_0_60px_rgba(0,212,255,0.3)] max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-cyan-400/50 bg-black shrink-0">
              <img src="/logo.png" alt="RABINJA" className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-white">
                RABINJA <span className="text-cyan-400">Account Access</span>
              </h2>
              <p className="text-[10px] font-mono text-zinc-400">
                Fake Google Auth • Instant 1-Click Test Accounts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center"
            aria-label="Close sign in dialog"
          >
            <X size={16} />
          </button>
        </div>

        <FakeGoogleAccountPicker
          reason={reason}
          onSuccess={() => setIsOpen(false)}
        />
      </div>
    </div>
  );
}
