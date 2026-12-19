'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  X, Trophy, Users, Bookmark, Film, Lock, Sparkles, ChevronRight, ShieldCheck
} from 'lucide-react';

interface BrowseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BrowseModal({ isOpen, onClose }: BrowseModalProps) {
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
      aria-labelledby="browse-modal-title"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3.5 bg-black/90 border-b border-zinc-800/80 backdrop-blur-md">
        <h2 id="browse-modal-title" className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <span>Browse By</span>
          <span className="text-[11px] font-mono text-cyan-400 px-2 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-800/40">
            PROJEX
          </span>
        </h2>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-700/60 flex items-center justify-center text-zinc-300 hover:text-white active:scale-95 transition-all cursor-pointer"
          aria-label="Close browse drawer"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full space-y-3 pb-12">
        <Link
          href="/explore"
          onClick={onClose}
          className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 to-zinc-950 border border-cyan-500/40 hover:border-cyan-400 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
              <Trophy size={20} />
            </div>
            <div>
              <span className="text-sm font-bold text-white block">RABINJATHON : PRIME EDITION 1.O</span>
              <span className="text-xs text-zinc-400">Teams, Round Winners &amp; Media</span>
            </div>
          </div>
          <ChevronRight size={16} className="text-cyan-400" />
        </Link>

        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/explore?tab=teams"
            onClick={onClose}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-cyan-400/50 transition-all text-center"
          >
            <Users size={20} className="text-cyan-400 mb-2" />
            <span className="text-xs font-bold text-white">Participating Teams</span>
            <span className="text-[10px] text-zinc-500 mt-0.5">Explore live teams</span>
          </Link>

          <Link
            href="/explore?tab=winners"
            onClick={onClose}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-amber-400/50 transition-all text-center"
          >
            <Trophy size={20} className="text-amber-400 mb-2" />
            <span className="text-xs font-bold text-white">Round Winners</span>
            <span className="text-[10px] text-zinc-500 mt-0.5">Live announcements</span>
          </Link>

          <Link
            href="/explore?tab=media"
            onClick={onClose}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-rose-400/50 transition-all text-center"
          >
            <Film size={20} className="text-rose-400 mb-2" />
            <span className="text-xs font-bold text-white">Media</span>
            <span className="text-[10px] text-zinc-500 mt-0.5">Live video hub</span>
          </Link>

          <Link
            href="/events"
            onClick={onClose}
            className="flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-emerald-400/50 transition-all text-center"
          >
            <ShieldCheck size={20} className="text-emerald-400 mb-2" />
            <span className="text-xs font-bold text-white">Global Events</span>
            <span className="text-[10px] text-zinc-500 mt-0.5">Live synced listings</span>
          </Link>
        </div>

        <Link
          href="/collections"
          onClick={onClose}
          className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-cyan-400/40 transition-all"
        >
          <div className="flex items-center gap-3">
            <Bookmark size={18} className="text-cyan-400" />
            <span className="text-sm font-semibold text-white">Saved Teams &amp; Contacts</span>
          </div>
          <ChevronRight size={16} className="text-zinc-500" />
        </Link>

        <Link
          href="/nex"
          onClick={onClose}
          className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-cyan-400/40 transition-all"
        >
          <div className="flex items-center gap-3">
            <Sparkles size={18} className="text-cyan-400" />
            <span className="text-sm font-semibold text-white">NEX AI</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
            Coming Soon
          </span>
        </Link>

        <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/50 border border-dashed border-zinc-800 text-zinc-500">
          <div className="flex items-center gap-3">
            <Lock size={17} />
            <span className="text-sm font-semibold">Explore Innovation</span>
          </div>
          <span className="text-[10px] font-mono uppercase">Locked</span>
        </div>
      </div>
    </div>
  );
}
