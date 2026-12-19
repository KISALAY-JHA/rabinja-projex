'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  X, User, Bookmark, Trophy, Compass, Sparkles,
  LogOut, ShieldCheck, FileText, ChevronRight, ExternalLink
} from 'lucide-react';
import type { SessionState } from '@/lib/projex-db';

interface MoreMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: SessionState | null;
  onLogout: () => void;
}

export function MoreMenuModal({ isOpen, onClose, session, onLogout }: MoreMenuModalProps) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-2xl animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3.5 bg-black/90 border-b border-zinc-800/80 backdrop-blur-md">
        <h2 className="text-lg font-bold text-white tracking-tight">Account &amp; More</h2>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-700/60 flex items-center justify-center text-zinc-300 hover:text-white active:scale-95 transition-all cursor-pointer"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full space-y-4 pb-12">
        {session ? (
          <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {session.avatarUrl ? (
                <img
                  src={session.avatarUrl}
                  alt={session.profile?.display_name || 'User'}
                  className="w-12 h-12 rounded-full object-cover border border-cyan-400/50 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center font-bold text-white text-base shrink-0">
                  {(session.profile?.display_name || session.email || 'R').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-white truncate">
                  {session.profile?.display_name || 'Builder'}
                </h3>
                <p className="text-xs font-mono text-cyan-400 truncate">
                  {session.profile?.username ? `@${session.profile.username}` : session.email}
                </p>
              </div>
            </div>
            <Link
              href={session.profile?.onboarding_completed ? '/profile' : '/onboarding'}
              onClick={onClose}
              className="text-xs px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-200 hover:border-cyan-400 shrink-0"
            >
              View
            </Link>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 to-blue-950/30 border border-cyan-500/30 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">Join RABINJA Projex</h3>
              <p className="text-xs text-zinc-400">Google or Email — no phone required</p>
            </div>
            <Link
              href="/auth/signup"
              onClick={onClose}
              className="text-xs font-bold px-4 py-2 rounded-xl bg-cyan-400 text-black hover:bg-cyan-300 font-mono shrink-0"
            >
              Join Free
            </Link>
          </div>
        )}

        <div className="space-y-2">
          {[
            { href: '/explore', label: 'Explore Rabinjathon', icon: Compass },
            { href: '/events', label: 'Live Competitions', icon: Trophy },
            { href: '/collections', label: 'Saved Teams & Contacts', icon: Bookmark },
            { href: '/profile', label: 'My Profile & Team', icon: User },
            { href: '/nex', label: 'NEX AI (Coming Soon)', icon: Sparkles },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-cyan-400/50 transition-all text-zinc-200 hover:text-white"
            >
              <div className="flex items-center gap-3">
                <item.icon size={18} className="text-cyan-400" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <ChevronRight size={16} className="text-zinc-500" />
            </Link>
          ))}
        </div>

        <div className="space-y-2 pt-2 border-t border-zinc-900">
          <Link
            href="/privacy"
            onClick={onClose}
            className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-900 text-zinc-400 hover:text-white text-sm"
          >
            <span className="flex items-center gap-3"><ShieldCheck size={16} /> Privacy Policy</span>
            <ChevronRight size={15} />
          </Link>
          <Link
            href="/terms"
            onClick={onClose}
            className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-900 text-zinc-400 hover:text-white text-sm"
          >
            <span className="flex items-center gap-3"><FileText size={16} /> Terms of Service</span>
            <ChevronRight size={15} />
          </Link>
          <a
            href="https://rabinjasquad.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-900 text-cyan-400 hover:text-cyan-300 text-sm"
          >
            <span>Official Site (rabinjasquad.in)</span>
            <ExternalLink size={15} />
          </a>
        </div>

        {session && (
          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 hover:bg-rose-950/70 text-sm font-semibold cursor-pointer"
          >
            <LogOut size={16} /> Sign Out
          </button>
        )}
      </div>
    </div>
  );
}
