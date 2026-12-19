'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Trophy, Users, Search, Bookmark, BookmarkCheck,
  ArrowRight, Loader2, Sparkles, Compass
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  fetchAllTeamsWithCounts,
  fetchRoundWinners,
  fetchSavedTeamIds,
  toggleSaveTeam,
  subscribeToTable,
  type TeamWithMembers,
  type RoundWinnerRow,
} from '@/lib/projex-db';

export default function ExplorePage() {
  const router = useRouter();
  const { session } = useAuth();

  const [tab, setTab] = useState<'teams' | 'winners'>('teams');
  const [search, setSearch] = useState('');
  const [teams, setTeams] = useState<TeamWithMembers[]>([]);
  const [winners, setWinners] = useState<RoundWinnerRow[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const [teamList, winnerList] = await Promise.all([
      fetchAllTeamsWithCounts(),
      fetchRoundWinners(),
    ]);
    setTeams(teamList);
    setWinners(winnerList);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
    const unsubTeams = subscribeToTable('teams', loadData);
    const unsubWinners = subscribeToTable('round_winners', loadData);
    return () => {
      unsubTeams();
      unsubWinners();
    };
  }, [loadData]);

  useEffect(() => {
    if (!session?.userId) {
      setSavedIds([]);
      return;
    }
    fetchSavedTeamIds(session.userId).then(setSavedIds);
  }, [session?.userId]);

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.username.toLowerCase().includes(q) ||
        (t.track || '').toLowerCase().includes(q)
    );
  }, [teams, search]);

  const handleToggleSave = async (e: React.MouseEvent, teamId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!session) {
      router.push('/auth/login');
      return;
    }
    const nowSaved = await toggleSaveTeam(session.userId, teamId);
    setSavedIds((prev) =>
      nowSaved ? [...prev, teamId] : prev.filter((id) => id !== teamId)
    );
  };

  return (
    <div className="min-h-screen bg-black pb-28">
      {/* Anime Hero Header */}
      <section className="relative overflow-hidden border-b border-cyan-500/20">
        <img
          src="/images/anime/explore-teams.jpg"
          alt="Participating Teams Arena"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/40" />

        <div className="container-page relative z-10 py-10 sm:py-14">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-cyan-400/40 text-[11px] font-mono text-cyan-300">
              <Compass size={13} /> EXPLORE // WINNERS &amp; TEAMS
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Round Winners &amp; <span className="text-cyan-400">Participating Teams</span>
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
              Browse real teams competing in RABINJA Projex and track official round winners as they are announced live.
            </p>
          </div>

          {/* Segment Tabs */}
          <div className="mt-7 inline-flex p-1 rounded-2xl bg-black/80 border border-zinc-800 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setTab('teams')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                tab === 'teams'
                  ? 'bg-cyan-400 text-black shadow-[0_0_16px_rgba(0,212,255,0.35)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Users size={15} />
              <span>Participating Teams</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${tab === 'teams' ? 'bg-black/15 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                {teams.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setTab('winners')}
              className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                tab === 'winners'
                  ? 'bg-amber-400 text-black shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Trophy size={15} />
              <span>Round Winners</span>
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${tab === 'winners' ? 'bg-black/15 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                {winners.length}
              </span>
            </button>
          </div>
        </div>
      </section>

      <div className="container-page py-8 sm:py-10 space-y-6">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-zinc-400 gap-3">
            <Loader2 size={28} className="animate-spin text-cyan-400" />
            <span className="text-xs font-mono">Loading live data…</span>
          </div>
        ) : tab === 'winners' ? (
          /* ── ROUND WINNERS TAB ── */
          winners.length === 0 ? (
            <div className="max-w-xl mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-amber-500/30 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                <Trophy size={26} />
              </div>
              <h2 className="font-display text-xl font-bold text-white">No Round Winners Yet</h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                This arena stays clean with zero sample or fake winners. Official winners will appear here live as each competition round concludes.
              </p>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-black font-bold text-xs sm:text-sm hover:bg-amber-300 transition-colors"
              >
                View Live Competitions <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {winners.map((w) => (
                <div
                  key={w.id}
                  className="p-5 rounded-2xl bg-[#050811] border border-amber-500/30 hover:border-amber-400/60 transition-all space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 font-mono text-[10px] font-bold uppercase">
                      Round {w.round_number} • #{w.rank}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-400 truncate">{w.event_name}</span>
                  </div>

                  <div className="flex items-center gap-3.5">
                    {w.team_logo_url ? (
                      <img
                        src={w.team_logo_url}
                        alt={w.team_name}
                        className="w-12 h-12 rounded-xl object-cover border border-amber-400/40 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                        <Trophy size={20} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-white text-base truncate">{w.team_name}</h3>
                      <p className="text-xs font-mono text-amber-300 truncate">{w.award_title}</p>
                    </div>
                  </div>

                  {w.summary && <p className="text-xs text-zinc-400 leading-relaxed">{w.summary}</p>}

                  {w.team_username && (
                    <Link
                      href={`/team?u=${encodeURIComponent(w.team_username)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300"
                    >
                      View Team Page <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )
        ) : (
          /* ── PARTICIPATING TEAMS TAB ── */
          <div className="space-y-6">
            {/* Search bar */}
            <div className="relative max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams by name, @handle, or track…"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-500"
              />
            </div>

            {filteredTeams.length === 0 ? (
              <div className="max-w-xl mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-cyan-500/30 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
                  <Sparkles size={26} />
                </div>
                <h2 className="font-display text-xl font-bold text-white">
                  {search ? 'No teams match your search' : 'Be the First Team Here'}
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {search
                    ? 'Try a different team name or handle.'
                    : 'No sample or fake teams are shown. Create your account and register your real team (even solo) to claim the first spot!'}
                </p>
                {!search && (
                  <Link
                    href={session ? '/onboarding' : '/auth/signup'}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300 transition-colors"
                  >
                    Create Your Team Page <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTeams.map((t) => {
                  const isSaved = savedIds.includes(t.id);
                  return (
                    <Link
                      key={t.id}
                      href={`/team?u=${encodeURIComponent(t.username)}`}
                      className="group p-5 rounded-2xl bg-[#050811] border border-zinc-800 hover:border-cyan-400/60 transition-all flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={t.logo_url}
                            alt={t.name}
                            className="w-14 h-14 rounded-2xl object-cover border border-cyan-500/30 shrink-0 bg-black"
                          />
                          <div className="min-w-0">
                            <h3 className="font-display font-bold text-white text-base group-hover:text-cyan-300 transition-colors truncate">
                              {t.name}
                            </h3>
                            <p className="text-xs font-mono text-cyan-400 truncate">@{t.username}</p>
                            <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                              <Users size={12} /> {t.memberCount} {t.memberCount === 1 ? 'member' : 'members'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleToggleSave(e, t.id)}
                          aria-label={isSaved ? 'Remove from saved teams' : 'Save team'}
                          className={`p-2 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                            isSaved
                              ? 'bg-cyan-950/60 border-cyan-400/50 text-cyan-300'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-zinc-900 text-xs">
                        <span className="text-zinc-500 font-mono truncate">
                          {t.track || 'Open Innovation'}
                        </span>
                        <span className="text-cyan-400 font-mono font-bold group-hover:translate-x-0.5 transition-transform shrink-0">
                          Open →
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
