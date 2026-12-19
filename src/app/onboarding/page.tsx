'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  User, AtSign, Users, Upload, Search, CheckCircle2,
  AlertCircle, Loader2, ArrowRight, Sparkles, X, Image as ImageIcon, Heart
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  completeOnboarding,
  setTeamRabinjathonFlag,
  normalizeUsername,
  normalizeTeamUsername,
  validateLogoFile,
  searchTeams,
  type TeamRow,
} from '@/lib/projex-db';

export default function OnboardingPage() {
  const router = useRouter();
  const { session, loading: authLoading, refresh } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [earlyUpdatesOptIn, setEarlyUpdatesOptIn] = useState(true);

  const [teamMode, setTeamMode] = useState<'create' | 'join'>('create');

  // Create team state
  const [teamName, setTeamName] = useState('');
  const [teamUsername, setTeamUsername] = useState('');
  const [teamTrack, setTeamTrack] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Search/Join existing team state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TeamRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<TeamRow | null>(null);

  // Post-creation Rabinjathon question state
  const [createdTeam, setCreatedTeam] = useState<TeamRow | null>(null);
  const [rabinjathonStep, setRabinjathonStep] = useState<'none' | 'ask' | 'thankyou'>('none');
  const [answering, setAnswering] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (rabinjathonStep !== 'none') return;
    if (!authLoading && !session) {
      router.replace('/auth/login');
      return;
    }
    if (session?.profile?.onboarding_completed) {
      router.replace('/profile');
      return;
    }
    if (session && !displayName) {
      const fromMeta = session.profile?.display_name || '';
      if (fromMeta) setDisplayName(fromMeta);
    }
  }, [session, authLoading, router, displayName, rabinjathonStep]);

  useEffect(() => {
    if (teamMode !== 'join') return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      const found = await searchTeams(searchQuery);
      if (active) {
        setSearchResults(found);
        setSearching(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, teamMode]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateLogoFile(file);
    if (err) {
      setError(err);
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setError('');

    if (teamMode === 'create' && !logoFile) {
      setError('Uploading a team logo is mandatory when creating a team.');
      return;
    }
    if (teamMode === 'join' && !selectedTeam) {
      setError('Please search and select an existing team to join.');
      return;
    }

    setSubmitting(true);
    try {
      const { team } = await completeOnboarding({
        userId: session.userId,
        displayName,
        username,
        avatarUrl: session.avatarUrl,
        teamMode,
        existingTeamId: selectedTeam?.id,
        newTeam:
          teamMode === 'create' && logoFile
            ? {
                name: teamName,
                username: teamUsername,
                logoFile,
                track: teamTrack,
              }
            : undefined,
        earlyUpdatesOptIn,
      });

      await refresh();

      if (teamMode === 'create') {
        setCreatedTeam(team);
        setRabinjathonStep('ask');
        setSubmitting(false);
      } else {
        router.replace(`/team?u=${encodeURIComponent(team.username)}`);
      }
    } catch (err: any) {
      setError(err?.message || 'Could not complete setup. Please check your fields.');
      setSubmitting(false);
    }
  };

  const handleRabinjathonAnswer = async (yes: boolean) => {
    if (!createdTeam) return;
    setAnswering(true);
    try {
      await setTeamRabinjathonFlag(createdTeam.id, yes);
    } catch {
      // safe fallback
    } finally {
      setAnswering(false);
    }

    if (yes) {
      setRabinjathonStep('thankyou');
    } else {
      router.replace(`/team?u=${encodeURIComponent(createdTeam.username)}`);
    }
  };

  if (rabinjathonStep === 'ask' && createdTeam) {
    return (
      <div className="min-h-[85vh] bg-black flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-3xl bg-[#050811] border-2 border-cyan-400/50 p-7 sm:p-9 text-center space-y-6 shadow-[0_0_60px_rgba(0,212,255,0.2)]">
          <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-cyan-400 shadow-[0_0_30px_rgba(0,212,255,0.35)] mx-auto bg-black">
            <img
              src="/images/events/rabinjathon-name-logo.jpeg"
              alt="Rabinjathon Prime Edition 1.O"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-[11px] font-mono text-emerald-300">
              <CheckCircle2 size={12} /> Team @{createdTeam.username} Created!
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
              IS THIS TEAM IN RABINJATHON PRIME EDITION 1.O?
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={answering}
              onClick={() => handleRabinjathonAnswer(true)}
              className="py-3 px-4 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(0,212,255,0.35)] cursor-pointer disabled:opacity-60"
            >
              Yes!
            </button>
            <button
              type="button"
              disabled={answering}
              onClick={() => handleRabinjathonAnswer(false)}
              className="py-3 px-4 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-200 font-semibold text-sm hover:border-zinc-500 transition-colors cursor-pointer disabled:opacity-60"
            >
              Not yet
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (rabinjathonStep === 'thankyou' && createdTeam) {
    return (
      <div className="min-h-[85vh] bg-black flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-3xl bg-gradient-to-b from-[#071428] to-[#050811] border-2 border-cyan-400/60 p-8 sm:p-10 text-center space-y-6 shadow-[0_0_70px_rgba(0,212,255,0.25)]">
          <div className="w-20 h-20 rounded-full bg-rose-500/15 border-2 border-rose-400/60 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(244,63,94,0.35)]">
            <Heart size={36} className="text-rose-400 fill-rose-400 animate-pulse" />
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Thank You, Buddy!
            </h1>
            <p className="text-sm sm:text-base text-cyan-100 leading-relaxed">
              Your just one click provided us the encouragement. We promise in future we will try not let you down buddy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.replace(`/team?u=${encodeURIComponent(createdTeam.username)}`)}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 shadow-[0_0_24px_rgba(0,212,255,0.4)] cursor-pointer"
          >
            <span>Open My Team Page</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  }

  if (authLoading || !session) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-black">
        <Loader2 size={28} className="animate-spin text-cyan-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-4 py-8 sm:py-12 pb-28">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/50 border border-cyan-500/30 text-[11px] font-mono text-cyan-300 mb-3">
            <Sparkles size={12} /> STEP 2 OF 2 // IDENTITY &amp; TEAM SETUP
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white mb-2">
            Set up your Builder &amp; Team Profile
          </h1>
          <p className="text-sm text-zinc-400 max-w-lg mx-auto">
            Every builder on RABINJA Projex belongs to a unique team page — even if you’re competing solo.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#050811] border border-cyan-500/20 p-5 sm:p-8 space-y-7 shadow-[0_0_50px_rgba(0,212,255,0.06)]"
        >
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs sm:text-sm text-rose-200">
              <AlertCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Personal Profile */}
          <div className="space-y-4">
            <h2 className="font-display text-sm uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <User size={15} /> 1. Your Personal Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="onb-name" className="block text-xs font-mono text-zinc-400 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="onb-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600"
                />
              </div>
              <div>
                <label htmlFor="onb-username" className="block text-xs font-mono text-zinc-400 mb-1.5">
                  Unique Username *
                </label>
                <div className="relative">
                  <AtSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="onb-username"
                    type="text"
                    required
                    minLength={3}
                    maxLength={24}
                    value={username}
                    onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                    placeholder="your_username"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm font-mono text-white placeholder:text-zinc-600"
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">Lowercase letters, numbers, underscores.</p>
              </div>
            </div>
          </div>

          <div className="h-px bg-zinc-800/80" />

          {/* 2. Team */}
          <div className="space-y-4">
            <h2 className="font-display text-sm uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Users size={15} /> 2. Your Team (Mandatory — Solo Counts!)
            </h2>

            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-black border border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setTeamMode('create');
                  setError('');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  teamMode === 'create'
                    ? 'bg-cyan-400 text-black shadow-[0_0_15px_rgba(0,212,255,0.35)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Create New Team
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeamMode('join');
                  setError('');
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  teamMode === 'join'
                    ? 'bg-cyan-400 text-black shadow-[0_0_15px_rgba(0,212,255,0.35)]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Join Existing Team
              </button>
            </div>

            {teamMode === 'create' ? (
              <div className="space-y-4 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="team-name" className="block text-xs font-mono text-zinc-400 mb-1.5">
                      Team Name *
                    </label>
                    <input
                      id="team-name"
                      type="text"
                      required={teamMode === 'create'}
                      minLength={2}
                      maxLength={60}
                      value={teamName}
                      onChange={(e) => {
                        setTeamName(e.target.value);
                        if (!teamUsername) {
                          setTeamUsername(normalizeTeamUsername(e.target.value));
                        }
                      }}
                      placeholder="e.g. Nova Builders"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600"
                    />
                  </div>
                  <div>
                    <label htmlFor="team-username" className="block text-xs font-mono text-zinc-400 mb-1.5">
                      Team Username *
                    </label>
                    <div className="relative">
                      <AtSign size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input
                        id="team-username"
                        type="text"
                        required={teamMode === 'create'}
                        minLength={2}
                        maxLength={32}
                        value={teamUsername}
                        onChange={(e) => setTeamUsername(normalizeTeamUsername(e.target.value))}
                        placeholder="nova-builders"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm font-mono text-white placeholder:text-zinc-600"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="team-track" className="block text-xs font-mono text-zinc-400 mb-1.5">
                    Focus Area / Track (optional)
                  </label>
                  <input
                    id="team-track"
                    type="text"
                    maxLength={60}
                    value={teamTrack}
                    onChange={(e) => setTeamTrack(e.target.value)}
                    placeholder="e.g. AI, Hardware & IoT, Climate Tech, Web"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1.5">
                    Team Logo * <span className="text-rose-400">(Mandatory — PNG, JPG, or WebP, max 2 MB)</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLogoChange}
                    className="hidden"
                    id="team-logo-input"
                  />
                  {logoPreview ? (
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-black border border-cyan-400/50">
                      <img
                        src={logoPreview}
                        alt="Team logo preview"
                        className="w-16 h-16 rounded-2xl object-cover border border-cyan-400/40 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{logoFile?.name}</p>
                        <p className="text-xs text-emerald-400 flex items-center gap-1 mt-0.5">
                          <CheckCircle2 size={13} /> Ready to upload
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearLogo}
                        className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-900 cursor-pointer"
                        aria-label="Remove logo"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="team-logo-input"
                      className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-zinc-700 hover:border-cyan-400 bg-black cursor-pointer transition-colors text-center"
                    >
                      <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                        <Upload size={20} />
                      </div>
                      <div className="text-sm font-semibold text-white">Click to upload your team logo</div>
                      <div className="text-xs text-zinc-500 flex items-center gap-1">
                        <ImageIcon size={12} /> Square emblem recommended (max 2 MB)
                      </div>
                    </label>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-zinc-400">
                  Search by team name or <span className="font-mono text-cyan-300">@username</span> to join an existing team.
                </p>
                <div className="relative">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search existing teams..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600"
                  />
                </div>

                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {searching ? (
                    <div className="flex items-center justify-center py-6 text-zinc-400 text-xs gap-2">
                      <Loader2 size={15} className="animate-spin text-cyan-400" /> Searching teams…
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="text-center py-6 px-3 rounded-xl bg-black border border-zinc-800/80">
                      <p className="text-sm text-zinc-400">No matching teams found yet.</p>
                      <button
                        type="button"
                        onClick={() => setTeamMode('create')}
                        className="mt-2 text-xs font-semibold text-cyan-400 hover:underline cursor-pointer"
                      >
                        Create this team instead →
                      </button>
                    </div>
                  ) : (
                    searchResults.map((t) => {
                      const active = selectedTeam?.id === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedTeam(t)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_15px_rgba(0,212,255,0.2)]'
                              : 'bg-black border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <img
                            src={t.logo_url}
                            alt={t.name}
                            className="w-11 h-11 rounded-xl object-cover border border-zinc-700 shrink-0 bg-zinc-900"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold text-white truncate">{t.name}</div>
                            <div className="text-xs font-mono text-cyan-400 truncate">@{t.username}</div>
                          </div>
                          {active && <CheckCircle2 size={18} className="text-cyan-400 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-px bg-zinc-800/80" />

          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 cursor-pointer">
            <input
              type="checkbox"
              checked={earlyUpdatesOptIn}
              onChange={(e) => setEarlyUpdatesOptIn(e.target.checked)}
              className="mt-1 accent-cyan-400 w-4 h-4"
            />
            <span className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              <strong className="text-white">Get early updates &amp; offers</strong> for RABINJATHON events, round alerts, and builder perks.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 active:scale-[0.99] transition-all shadow-[0_0_25px_rgba(0,212,255,0.35)] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? <Loader2 size={17} className="animate-spin" /> : null}
            <span>{teamMode === 'create' ? 'Create Account & Team Page' : 'Join Team & Finish Setup'}</span>
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
}
