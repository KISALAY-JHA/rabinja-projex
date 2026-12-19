'use client';

import React, { useEffect, useState, useMemo, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Trophy, Users, Search, Bookmark, BookmarkCheck,
  ArrowRight, Loader2, Sparkles, Lock, Film, ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  fetchAllTeamsWithCounts,
  fetchRoundWinners,
  fetchMediaItems,
  fetchSavedTeamIds,
  toggleSaveTeam,
  subscribeToTable,
  type TeamWithMembers,
  type RoundWinnerRow,
  type MediaItemRow,
} from '@/lib/projex-db';

function ExploreInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { session } = useAuth();
  const searchRef = useRef<HTMLInputElement>(null);

  const [topSection, setTopSection] = useState<'rabinjathon' | 'innovation'>('rabinjathon');
  const [tab, setTab] = useState<'teams' | 'winners' | 'media'>('teams');

  const [search, setSearch] = useState('');
  const [teams, setTeams] = useState<TeamWithMembers[]>([]);
  const [winners, setWinners] = useState<RoundWinnerRow[]>([]);
  const [media, setMedia] = useState<MediaItemRow[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const qTab = params.get('tab');
    if (qTab === 'winners' || qTab === 'media' || qTab === 'teams') {
      setTopSection('rabinjathon');
      setTab(qTab);
    }
    if (params.get('focus') === 'search') {
      setTimeout(() => searchRef.current?.focus(), 200);
    }
  }, [params]);

  const loadData = useCallback(async () => {
    const [teamList, winnerList, mediaList] = await Promise.all([
      fetchAllTeamsWithCounts(),
      fetchRoundWinners(),
      fetchMediaItems(),
    ]);
    setTeams(teamList);
    setWinners(winnerList);
    setMedia(mediaList);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
    const unsubTeams = subscribeToTable('teams', loadData);
    const unsubWinners = subscribeToTable('round_winners', loadData);
    const unsubMedia = subscribeToTable('media_items', loadData);
    return () => {
      unsubTeams();
      unsubWinners();
      unsubMedia();
    };
  }, [loadData]);

  useEffect(() => {
    if (!session?.userId) {
      setSavedIds([]);
      return;
    }
    fetchSavedTeamIds(session.userId).then(setSavedIds);
  }, [session?.userId]);

  const officialSquad = useMemo(
    () =>
      teams.find(
        (t) =>
          t.is_official_squad ||
          ['rabinja_squad', 'rabinja-squad', 'rabinjasquad'].includes(t.username.toLowerCase())
      ) || null,
    [teams]
  );

  const participatingTeams = useMemo(
    () =>
      teams.filter(
        (t) =>
          !t.is_official_squad &&
          !['rabinja_squad', 'rabinja-squad', 'rabinjasquad'].includes(t.username.toLowerCase())
      ),
    [teams]
  );

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return participatingTeams;
    return participatingTeams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.username.toLowerCase().includes(q) ||
        (t.track || '').toLowerCase().includes(q)
    );
  }, [participatingTeams, search]);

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
    <div className="min-h-screen bg-black pb-36 md:pb-16">
      {/* ── CLEAN TOP MODE BAR (Non-sticky so it never overlaps hero content on mobile) ── */}
      <div className="border-b border-zinc-800/80 bg-[#050811] relative z-10">
        <div className="container-page">
          <div className="grid grid-cols-2 sm:inline-flex gap-0 sm:gap-2">
            <button
              type="button"
              onClick={() => setTopSection('rabinjathon')}
              className={`relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-3.5 text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                topSection === 'rabinjathon'
                  ? 'text-cyan-300'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Trophy size={14} className={`shrink-0 ${topSection === 'rabinjathon' ? 'text-cyan-400' : ''}`} />
              <span className="whitespace-nowrap">
                <span className="hidden sm:inline">Explore </span>Rabinjathon
              </span>
              {topSection === 'rabinjathon' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_12px_rgba(0,212,255,0.9)]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setTopSection('innovation')}
              className={`relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-3.5 text-xs sm:text-sm font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                topSection === 'innovation'
                  ? 'text-zinc-200'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Lock size={13} className="shrink-0" />
              <span className="whitespace-nowrap">
                <span className="hidden sm:inline">Explore </span>Innovation
              </span>
              {topSection === 'innovation' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-zinc-400" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── VIEW: EXPLORE INNOVATION (LOCKED — ZERO DESCRIPTION) ── */}
      {topSection === 'innovation' ? (
        <section className="container-page py-24 sm:py-32 flex items-center justify-center">
          <div className="max-w-sm w-full rounded-3xl bg-[#050811] border border-zinc-800 p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-zinc-400 mx-auto">
              <Lock size={28} />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-white tracking-wide uppercase">
              Locked
            </h1>
            <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">
              Coming Soon
            </p>
            <button
              type="button"
              onClick={() => setTopSection('rabinjathon')}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs font-mono uppercase hover:bg-cyan-300 cursor-pointer"
            >
              Back to Rabinjathon
            </button>
          </div>
        </section>
      ) : (
        /* ── VIEW: EXPLORE RABINJATHON ── */
        <>
          {/* Sleek Hero Header */}
          <section className="relative overflow-hidden border-b border-cyan-500/20">
            <img
              src="/images/anime/explore-teams.jpg"
              alt="Rabinjathon Arena"
              loading="eager"
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/45" />

            <div className="container-page relative z-10 py-6 sm:py-10">
              <div className="flex items-center gap-3.5 sm:gap-5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border-2 border-cyan-400/60 bg-black shrink-0 shadow-[0_0_24px_rgba(0,212,255,0.28)]">
                  <img
                    src="/images/events/rabinjathon-name-logo.jpeg"
                    alt="Rabinjathon"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] font-mono text-cyan-400 uppercase tracking-widest font-bold">
                    Official Showcase Hub
                  </div>
                  <h1 className="font-display text-lg sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                    RABINJATHON : PRIME EDITION 1.O
                  </h1>
                </div>
              </div>
            </div>
          </section>

          {/* ── UNIFIED 3-TAB BAR (Participating Teams | Round Winners | Media) ── */}
          <div className="border-b border-zinc-800/80 bg-[#050811]">
            <div className="container-page">
              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:gap-2 py-2.5">
                <button
                  type="button"
                  onClick={() => setTab('teams')}
                  className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all cursor-pointer ${
                    tab === 'teams'
                      ? 'bg-cyan-400 text-black shadow-[0_0_16px_rgba(0,212,255,0.35)]'
                      : 'bg-black/60 text-zinc-400 border border-zinc-800/80 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  <Users size={14} className="shrink-0" />
                  <span className="truncate">
                    <span className="hidden sm:inline">Participating </span>Teams
                  </span>
                  <span
                    className={`hidden sm:inline-block px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                      tab === 'teams' ? 'bg-black/15 text-black' : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {participatingTeams.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('winners')}
                  className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all cursor-pointer ${
                    tab === 'winners'
                      ? 'bg-amber-400 text-black shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                      : 'bg-black/60 text-zinc-400 border border-zinc-800/80 hover:text-white hover:border-zinc-700'
                  }`}
                >
                  <Trophy size={14} className="shrink-0" />
                  <span className="truncate">
                    <span className="hidden sm:inline">Round </span>Winners
                  </span>
                  <span
                    className={`hidden sm:inline-block px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                      tab === 'winners' ? 'bg-black/15 text-black' : 'bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    {winners.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('media')}
                  className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-5 py-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-all cursor-pointer ${
                    tab === 'media'
                      ? 'bg-gradient-to-r from-rose-500 to-cyan-500 text-white shadow-[0_0_18px_rgba(244,63,94,0.38)]'
                      : 'bg-black/60 text-rose-300 border border-rose-500/35 hover:text-white hover:border-rose-400'
                  }`}
                >
                  <Film size={14} className="shrink-0" />
                  <span className="uppercase tracking-wide font-mono">Media</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main Tab Content */}
          <div className="container-page py-8 sm:py-10 space-y-12">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center text-zinc-400 gap-3">
                <Loader2 size={28} className="animate-spin text-cyan-400" />
                <span className="text-xs font-mono">Loading live data…</span>
              </div>
            ) : tab === 'media' ? (
              media.length === 0 ? (
                <div className="max-w-xl mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-rose-500/35 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                    <Film size={26} />
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">Media Showcase — Empty</h2>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Live submission videos and RABINJA Originals (via Google &amp; Instagram links) will be showcased here once rounds begin.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {media.map((item) => (
                    <a
                      key={item.id}
                      href={item.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-5 rounded-2xl bg-[#050811] border border-zinc-800 hover:border-rose-400/50 transition-all space-y-3"
                    >
                      <span className="inline-block px-2 py-0.5 rounded-full bg-rose-950/60 border border-rose-500/30 text-rose-300 text-[10px] font-mono uppercase">
                        {item.category === 'rabinja_original' ? 'RABINJA Original' : 'Team Submission'}
                      </span>
                      <h3 className="font-display font-bold text-white text-base">{item.title}</h3>
                      <p className="text-xs font-mono text-cyan-400">{item.source_label} ↗</p>
                    </a>
                  ))}
                </div>
              )
            ) : tab === 'winners' ? (
              winners.length === 0 ? (
                <div className="max-w-xl mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-amber-500/30 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                    <Trophy size={26} />
                  </div>
                  <h2 className="font-display text-xl font-bold text-white">No Round Winners Yet</h2>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Zero fake winners. Official Rabinjathon : Prime Edition 1.O round winners will appear here live once announced.
                  </p>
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
              <div className="space-y-6">
                <div className="relative max-w-md">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 pointer-events-none" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search participating teams…"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-500"
                  />
                </div>

                {filteredTeams.length === 0 ? (
                  <div className="max-w-xl mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-cyan-500/30 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
                      <Sparkles size={26} />
                    </div>
                    <h2 className="font-display text-xl font-bold text-white">
                      {search ? 'No teams match your search' : 'Be the First Participating Team'}
                    </h2>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {search
                        ? 'Try a different team name or handle.'
                        : 'Create your account and register your team to appear in Rabinjathon : Prime Edition 1.O.'}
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
                                <div className="flex items-center gap-2 mt-1 text-[11px] text-zinc-400">
                                  <span className="flex items-center gap-1">
                                    <Users size={12} /> {t.memberCount} {t.memberCount === 1 ? 'member' : 'members'}
                                  </span>
                                  {t.is_rabinjathon_prime_1 && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 font-mono text-[9px] uppercase">
                                      Prime 1.O
                                    </span>
                                  )}
                                </div>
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

            {/* ── SPECIAL BOTTOM SECTION: ABOUT RABINJA SQUAD & MEMBERS ── */}
            <section className="pt-8 border-t border-zinc-900">
              <div className="rounded-3xl bg-gradient-to-br from-[#071022] via-[#050811] to-black border border-cyan-500/35 p-6 sm:p-8 space-y-6 shadow-[0_0_40px_rgba(0,212,255,0.08)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-cyan-400/70 bg-black shrink-0 shadow-[0_0_20px_rgba(0,212,255,0.3)]">
                      <img
                        src={officialSquad?.logo_url || '/logo-sm.webp'}
                        alt="RABINJA SQUAD"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-400/40 text-[10px] font-mono font-bold text-cyan-300 uppercase mb-1">
                        <ShieldCheck size={11} /> Official Organizer Team
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                        {officialSquad?.name || 'RABINJA SQUAD'}
                      </h2>
                      <p className="text-xs font-mono text-cyan-400">
                        @{officialSquad?.username || 'rabinja_squad'}
                      </p>
                    </div>
                  </div>
                  {officialSquad && (
                    <Link
                      href={`/team?u=${encodeURIComponent(officialSquad.username)}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300 shrink-0"
                    >
                      View Squad Page <ArrowRight size={14} />
                    </Link>
                  )}
                </div>

                <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl">
                  {officialSquad?.bio ||
                    'RABINJA SQUAD is the student-led team behind RABINJA Projex and Rabinjathon — building an authentic, transparent platform where innovators worldwide can showcase real work, discover global hackathons, and connect with fellow builders.'}
                </p>

                {officialSquad && officialSquad.members.length > 0 && (
                  <div className="space-y-3">
                    <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
                      Squad Members ({officialSquad.memberCount})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {officialSquad.members.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-3 p-3 rounded-2xl bg-black/80 border border-zinc-800"
                        >
                          {m.avatar_url ? (
                            <img
                              src={m.avatar_url}
                              alt={m.display_name}
                              className="w-10 h-10 rounded-xl object-cover border border-cyan-500/30 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center font-display font-bold text-cyan-300 shrink-0">
                              {m.display_name.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white truncate">{m.display_name}</div>
                            <div className="text-[11px] font-mono text-cyan-400 truncate">@{m.username}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center bg-black">
          <Loader2 size={28} className="animate-spin text-cyan-400" />
        </div>
      }
    >
      <ExploreInner />
    </Suspense>
  );
}
