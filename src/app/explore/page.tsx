'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Search, Flame, Sparkles, Trophy,
  Compass, Award, Layers
} from 'lucide-react';
import { ALL_SHOWCASE_PROJECTS, RABINJATHON_PROJECTS, type ProjectItem } from '@/lib/sample-data';
import { MobileProjectCard } from '@/components/project/MobileProjectCard';
import { MostInterestedHero } from '@/components/project/MostInterestedHero';
import { apiFetchProjects, getStoredUser, openFakeGoogleAuthModal, type AuthUser } from '@/lib/api-client';

const SEGMENT_TABS = [
  { key: 'rabinjathon_prime', label: '🏆 Rabinjathon: Prime 1.0', icon: Trophy },
  { key: 'rabinja_brand', label: '⭐ RABINJA Originals', icon: Sparkles },
  { key: 'all', label: 'All Projects', icon: Compass },
  { key: 'trending', label: 'Most Voted', icon: Flame },
];

const TRACK_CHIPS = [
  'All Tracks', 'RABINJA Original', 'Hardware & IoT', 'Health & Mind', 'FinTech', 'Social & Neural', 'IP & Security'
];

export default function ExplorePage() {
  const [activeTab, setActiveTab] = useState('rabinjathon_prime');
  const [selectedTrack, setSelectedTrack] = useState('All Tracks');
  const [query, setQuery] = useState('');
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(ALL_SHOWCASE_PROJECTS);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  // Fetch live projects and auth state
  useEffect(() => {
    apiFetchProjects().then((projs) => {
      if (projs && projs.length > 0) {
        setProjectsList(projs);
      }
    });
    const syncAuth = () => setAuthUser(getStoredUser());
    syncAuth();
    window.addEventListener('rabinja-auth-change', syncAuth);
    return () => window.removeEventListener('rabinja-auth-change', syncAuth);
  }, []);

  const filtered = useMemo(() => {
    let list = [...projectsList];

    // Filter by tab
    if (activeTab === 'rabinjathon_prime') {
      list = list.filter((p) => p.event_id === 'evt-rabinjathon-prime-1');
    } else if (activeTab === 'rabinja_brand') {
      list = list.filter((p) => p.is_rabinja_brand || p.category === 'RABINJA Original');
    } else if (activeTab === 'trending') {
      list = list.sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
    }

    // Filter by track chip
    if (selectedTrack !== 'All Tracks') {
      if (selectedTrack === 'RABINJA Original') {
        list = list.filter((p) => p.is_rabinja_brand || p.category === 'RABINJA Original');
      } else {
        const t = selectedTrack.toLowerCase();
        list = list.filter((p) =>
          p.category.toLowerCase().includes(t) ||
          p.tags.some((tag) => tag.toLowerCase().includes(t))
        );
      }
    }

    // Search query filter
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subtitle?.toLowerCase().includes(q) ||
          p.team_name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.tech_stack.some((ts) => ts.toLowerCase().includes(q))
      );
    }

    return list;
  }, [activeTab, selectedTrack, query, projectsList]);

  return (
    <div className="min-h-screen bg-black text-white pb-24 pt-2 sm:pt-4">
      {/* ── Brand Header Banner ── */}
      <div className="px-3 sm:px-4 pt-1 pb-2 max-w-4xl mx-auto">
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#05070E] via-zinc-950 to-[#05070E] border border-cyan-500/30 flex items-center justify-between gap-3 shadow-[0_0_30px_rgba(0,212,255,0.12)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl overflow-hidden bg-black border border-cyan-400/50 p-1 shrink-0 flex items-center justify-center">
              <img src="/logo.png" alt="RABINJA" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block">
                RABINJA LABS // SHOWCASE & RABINJATHON PRIME 1.0
              </span>
              <span className="text-[10px] text-zinc-400 font-mono">
                Open to browse • Sign in with Google (Accounts 1–3) to vote, discuss & claim certificates
              </span>
            </div>
          </div>
          {authUser ? (
            <Link
              href="/certificates"
              className="btn btn-ghost text-[11px] font-mono text-amber-300 border border-amber-500/40 hover:border-amber-400 py-1.5 px-3 shrink-0 flex items-center gap-1.5"
            >
              <Award size={13} />
              <span>Certificate ({authUser.accountLabel || authUser.displayName}) →</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openFakeGoogleAuthModal('vote, comment, discuss, or download certificates')}
              className="btn btn-ghost text-[11px] font-mono text-cyan-400 border border-cyan-500/30 hover:border-cyan-400 py-1.5 px-3 shrink-0"
            >
              Sign In (Google 1/2/3) →
            </button>
          )}
        </div>
      </div>

      {/* ── Search Bar Input ── */}
      <div className="px-3 sm:px-4 pt-2 pb-2 max-w-4xl mx-auto">
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-cyan-400 pointer-events-none" />
          <input
            id="explore-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects: Projex, Therapist, Smart Desk, Pet Shield..."
            className="w-full bg-[#05070E] border border-cyan-500/30 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,212,255,0.25)] transition-all font-mono"
          />
        </div>
      </div>

      {/* ── Segmented Top Tabs ── */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 mt-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-zinc-800/80 pb-2">
          {SEGMENT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all active:scale-95 ${
                  isActive
                    ? 'bg-cyan-400 text-black shadow-[0_0_15px_rgba(0,212,255,0.5)]'
                    : 'text-zinc-400 hover:text-white bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800/80'
                }`}
              >
                <Icon size={13} className={isActive ? 'text-black' : 'text-cyan-400'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Secondary Domain Filter Chips ── */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4 mt-2.5 mb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {TRACK_CHIPS.map((chip) => {
            const isSelected = selectedTrack === chip;
            return (
              <button
                key={chip}
                onClick={() => setSelectedTrack(chip)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono whitespace-nowrap transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 font-bold'
                    : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Rabinjathon Prime 1.0 Winners Podium Banner ── */}
      {!query && activeTab === 'rabinjathon_prime' && (
        <div className="max-w-4xl mx-auto px-3 sm:px-4 mb-5">
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-950/30 via-[#05070E] to-cyan-950/20 border border-amber-500/40 shadow-[0_0_30px_rgba(245,158,11,0.12)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-300 uppercase tracking-widest">
                  <Trophy size={12} className="text-amber-400" />
                  <span>RABINJATHON: PRIME EDITION 1.0 // OFFICIAL WINNERS</span>
                </div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-white mt-0.5">
                  Winners & Round 1–3 Verified Submissions
                </h2>
              </div>
              <Link
                href="/certificates"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-300 hover:text-white text-[11px] font-mono font-bold shrink-0"
              >
                <Award size={13} />
                <span>Download Certificates →</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {RABINJATHON_PROJECTS.filter((p) => p.rank && p.rank <= 3).map((winner) => (
                <Link
                  key={winner.id}
                  href={`/explore/${winner.slug}`}
                  className={`p-3 rounded-xl border transition-all text-left flex flex-col justify-between gap-2 ${
                    winner.rank === 1
                      ? 'bg-amber-950/30 border-amber-400/60 hover:border-amber-300'
                      : winner.rank === 2
                      ? 'bg-cyan-950/25 border-cyan-500/40 hover:border-cyan-400'
                      : 'bg-zinc-950/80 border-zinc-700 hover:border-zinc-500'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-1">
                      <span className={winner.rank === 1 ? 'text-amber-300' : winner.rank === 2 ? 'text-cyan-300' : 'text-emerald-300'}>
                        {winner.rank === 1 ? '🏆 1ST PLACE' : winner.rank === 2 ? '🥈 2ND PLACE' : '🥉 3RD PLACE'}
                      </span>
                      <span className="text-zinc-400">{winner.nex_score}/100</span>
                    </div>
                    <div className="font-display text-sm font-bold text-white line-clamp-1">
                      {winner.title}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400">
                      {winner.team_name}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-300">
                    <Layers size={10} />
                    <span>Inspect R1–R3 Rounds →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Most Interested Hero ── */}
      {!query && activeTab !== 'rabinja_brand' && activeTab !== 'rabinjathon_prime' && (
        <div className="max-w-4xl mx-auto">
          <MostInterestedHero projects={projectsList} />
        </div>
      )}

      {/* ── Main 2-Column Mobile Grid ── */}
      <div className="max-w-4xl mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
            {filtered.length} {filtered.length === 1 ? 'Innovation' : 'Innovations'}
          </span>
          <span className="text-[11px] text-cyan-400 font-mono font-medium">
            RABINJA Brand Ecosystem
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 px-4 bg-zinc-950/60 rounded-3xl border border-zinc-800/80 my-4">
            <Compass size={36} className="mx-auto text-zinc-600 mb-3" />
            <h3 className="font-display text-base font-bold text-white mb-1">
              No Projects Found
            </h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto mb-4 leading-relaxed font-mono">
              Try adjusting your search terms or switch category filter.
            </p>
            <button
              onClick={() => {
                setActiveTab('rabinja_brand');
                setSelectedTrack('All Tracks');
                setQuery('');
              }}
              className="btn btn-secondary text-xs py-2 px-3 font-mono"
            >
              Reset to RABINJA Originals
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((proj, idx) => (
              <MobileProjectCard
                key={proj.id}
                project={proj}
                featured={proj.status === 'featured'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
