'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Users, Bookmark, BookmarkCheck, Share2, ArrowLeft,
  Sparkles, Loader2, UserPlus, Check, Mail, ExternalLink, Compass
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  fetchTeamByUsername,
  fetchSavedTeamIds,
  toggleSaveTeam,
  addSavedContact,
  type TeamWithMembers,
  type ProfileRow,
} from '@/lib/projex-db';

function TeamPageInner() {
  const params = useSearchParams();
  const router = useRouter();
  const username = params.get('u') || '';
  const { session } = useAuth();

  const [team, setTeam] = useState<TeamWithMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [savingTeam, setSavingTeam] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedMemberIds, setSavedMemberIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      if (!username) {
        setTeam(null);
        setLoading(false);
        return;
      }
      const data = await fetchTeamByUsername(username);
      if (!active) return;
      setTeam(data);
      if (data && session?.userId) {
        const ids = await fetchSavedTeamIds(session.userId);
        if (active) setIsSaved(ids.includes(data.id));
      }
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, [username, session?.userId]);

  const handleSaveTeam = async () => {
    if (!session) {
      router.push('/auth/login');
      return;
    }
    if (!team) return;
    setSavingTeam(true);
    try {
      const next = await toggleSaveTeam(session.userId, team.id);
      setIsSaved(next);
      setFeedback(next ? 'Team saved to Collections.' : 'Removed from Collections.');
      setTimeout(() => setFeedback(null), 2500);
    } catch {
      setFeedback('Could not update saved state.');
    } finally {
      setSavingTeam(false);
    }
  };

  const handleSaveMemberContact = async (member: ProfileRow) => {
    if (!session) {
      router.push('/auth/login');
      return;
    }
    try {
      await addSavedContact({
        userId: session.userId,
        contactProfileId: member.id,
        displayName: member.display_name,
        username: member.username,
        teamName: team?.name || null,
        contactEmail: member.contact_email,
        contactGithub: member.contact_github,
        contactLinkedin: member.contact_linkedin,
        contactDiscord: member.contact_discord,
      });
      setSavedMemberIds((prev) => ({ ...prev, [member.id]: true }));
      setFeedback(`Saved ${member.display_name} to your Contacts.`);
      setTimeout(() => setFeedback(null), 2500);
    } catch {
      setFeedback('Could not save contact.');
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-black">
        <Loader2 size={28} className="animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-[70vh] bg-black flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4">
          <Users size={28} />
        </div>
        <h1 className="font-display text-2xl font-bold text-white mb-2">Team not found</h1>
        <p className="text-sm text-zinc-400 max-w-sm mb-6">
          No team with handle <span className="font-mono text-cyan-400">@{username || 'unknown'}</span> exists yet.
        </p>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300"
        >
          <Compass size={16} /> Explore Participating Teams
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-28">
      {/* Top Hero Banner */}
      <section className="relative overflow-hidden border-b border-cyan-500/20 bg-gradient-to-b from-[#071022] to-black">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="container-page py-8 sm:py-12 relative z-10">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-cyan-400 mb-6"
          >
            <ArrowLeft size={14} /> Back to Explore
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-6 min-w-0">
              <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-2 border-cyan-400/60 shadow-[0_0_30px_rgba(0,212,255,0.25)] bg-black shrink-0">
                <img src={team.logo_url} alt={team.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white truncate">
                  {team.name}
                </h1>
                <p className="font-mono text-sm text-cyan-400 mt-0.5">@{team.username}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-xs text-zinc-300">
                    <Users size={12} className="text-cyan-400" />
                    {team.memberCount} {team.memberCount === 1 ? 'Member' : 'Members'}
                  </span>
                  {team.track && (
                    <span className="px-2.5 py-1 rounded-full bg-cyan-950/50 border border-cyan-500/30 text-xs font-mono text-cyan-300">
                      {team.track}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveTeam}
                disabled={savingTeam}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isSaved
                    ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-400/60'
                    : 'bg-cyan-400 text-black hover:bg-cyan-300'
                }`}
              >
                {isSaved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                <span>{isSaved ? 'Saved' : 'Save Team'}</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs sm:text-sm font-semibold text-white hover:border-cyan-400 transition-colors cursor-pointer"
              >
                {copied ? <Check size={16} className="text-emerald-400" /> : <Share2 size={16} />}
                <span>{copied ? 'Copied' : 'Share'}</span>
              </button>
            </div>
          </div>

          {team.bio && (
            <p className="mt-5 text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
              {team.bio}
            </p>
          )}

          {feedback && (
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-300">
              <Check size={13} /> {feedback}
            </div>
          )}
        </div>
      </section>

      <div className="container-page py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Team Members */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2 mb-4">
              <Users size={18} className="text-cyan-400" /> Team Members
            </h2>
            {team.members.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#050811] border border-zinc-800 text-center text-sm text-zinc-400">
                No members have joined this team yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {team.members.map((m) => {
                  const isMe = session?.userId === m.id;
                  const saved = savedMemberIds[m.id];
                  return (
                    <div
                      key={m.id}
                      className="p-4 rounded-2xl bg-[#050811] border border-zinc-800/90 hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        {m.avatar_url ? (
                          <img
                            src={m.avatar_url}
                            alt={m.display_name}
                            className="w-12 h-12 rounded-xl object-cover border border-cyan-500/30 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/30 to-blue-700/30 border border-cyan-500/30 flex items-center justify-center font-display font-bold text-cyan-300 text-lg shrink-0">
                            {m.display_name.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-white truncate">{m.display_name}</span>
                            {m.role === 'lead' && (
                              <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[9px] font-mono uppercase">
                                Lead
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-mono text-zinc-400 truncate">@{m.username}</p>
                        </div>
                      </div>

                      {m.bio && <p className="text-xs text-zinc-400 line-clamp-2">{m.bio}</p>}

                      {/* Optional Contact Links + Save Contact */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
                        <div className="flex items-center gap-2 text-zinc-400">
                          {m.contact_email && (
                            <a href={`mailto:${m.contact_email}`} className="hover:text-cyan-400" title="Email">
                              <Mail size={14} />
                            </a>
                          )}
                          {m.contact_github && (
                            <a href={m.contact_github} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-400" title="GitHub">
                              <ExternalLink size={14} />
                            </a>
                          )}
                          {!m.contact_email && !m.contact_github && (
                            <span className="text-[11px] text-zinc-600 font-mono">No public links</span>
                          )}
                        </div>
                        {!isMe && (
                          <button
                            type="button"
                            onClick={() => handleSaveMemberContact(m)}
                            disabled={saved}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-cyan-400 text-[11px] font-mono text-zinc-200 transition-colors disabled:opacity-60 cursor-pointer"
                          >
                            {saved ? <Check size={12} className="text-emerald-400" /> : <UserPlus size={12} />}
                            <span>{saved ? 'Saved' : 'Save Contact'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Innovation Journey Module (Empty Right Now) */}
        <div className="space-y-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Sparkles size={18} className="text-cyan-400" /> Innovation Journey
          </h2>
          <div className="rounded-3xl bg-[#050811] border border-dashed border-cyan-500/30 p-7 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
              <Sparkles size={22} />
            </div>
            <h3 className="font-display text-base font-bold text-white">Journey Module Ready</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              This team’s build logs, round milestones, and verified innovation updates will appear here soon.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-[10px] font-mono uppercase tracking-wider text-zinc-400">
              Empty for now • Coming Soon
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TeamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center bg-black">
          <Loader2 size={28} className="animate-spin text-cyan-400" />
        </div>
      }
    >
      <TeamPageInner />
    </Suspense>
  );
}
