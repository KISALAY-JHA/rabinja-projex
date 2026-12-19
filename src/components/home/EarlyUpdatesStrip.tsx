'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Bell, ExternalLink, Sparkles } from 'lucide-react';
import { fetchRabinjathonUpdates, subscribeToTable, type RabinjathonUpdateRow } from '@/lib/projex-db';

export function EarlyUpdatesStrip() {
  const [updates, setUpdates] = useState<RabinjathonUpdateRow[]>([]);

  const load = useCallback(async () => {
    const data = await fetchRabinjathonUpdates();
    setUpdates(data);
  }, []);

  useEffect(() => {
    load();
    return subscribeToTable('rabinjathon_updates', load);
  }, [load]);

  return (
    <section className="border-y border-cyan-500/20 bg-[#040711]">
      <div className="container-page py-8 sm:py-10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <Bell size={17} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Early Updates &amp; Offers — RABINJATHON
              </h2>
              <p className="text-xs text-zinc-400">
                Create a free account to get early updates on Rabinjathon rounds, events, and partner offers.
              </p>
            </div>
          </div>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-950/60 border border-cyan-400/40 text-xs font-mono font-bold text-cyan-300 hover:bg-cyan-900/50 transition-colors w-fit shrink-0"
          >
            <Sparkles size={13} /> Opt In Free
          </Link>
        </div>

        {updates.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
            {updates.slice(0, 3).map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-2xl bg-black border border-zinc-800 space-y-2"
              >
                <span className="inline-block px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold uppercase">
                  {u.tag}
                </span>
                <h3 className="font-display font-bold text-sm text-white">{u.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{u.summary}</p>
                {u.action_url && (
                  <a
                    href={u.action_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400 hover:underline pt-1"
                  >
                    {u.action_label || 'Open Link'} <ExternalLink size={12} />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
