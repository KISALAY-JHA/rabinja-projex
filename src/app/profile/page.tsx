'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User, Mail, Users, Bookmark, LogOut, Save, CheckCircle2,
  AlertCircle, Loader2, ArrowRight, Bell, ExternalLink, Edit3, ShieldCheck, Camera
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { updateMyProfile, normalizeUsername, uploadProfileAvatar, validateLogoFile } from '@/lib/projex-db';

export default function ProfilePage() {
  const router = useRouter();
  const { session, loading, refresh, signOut } = useAuth();

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactGithub, setContactGithub] = useState('');
  const [contactLinkedin, setContactLinkedin] = useState('');
  const [contactDiscord, setContactDiscord] = useState('');
  const [earlyUpdates, setEarlyUpdates] = useState(true);

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !session) return;
    const err = validateLogoFile(file);
    if (err) {
      setStatusMsg({ type: 'err', text: err.replace('Team logo', 'Profile photo') });
      return;
    }
    setUploadingAvatar(true);
    setStatusMsg(null);
    try {
      const publicUrl = await uploadProfileAvatar(session.userId, file);
      await updateMyProfile(session.userId, { avatar_url: publicUrl });
      await refresh();
      setStatusMsg({ type: 'ok', text: 'Profile photo updated!' });
    } catch (uploadErr: any) {
      setStatusMsg({ type: 'err', text: uploadErr?.message || 'Could not upload profile photo.' });
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  useEffect(() => {
    if (!loading && session && !session.profile?.onboarding_completed) {
      router.replace('/onboarding');
      return;
    }
    if (session?.profile) {
      setDisplayName(session.profile.display_name || '');
      setUsername(session.profile.username || '');
      setBio(session.profile.bio || '');
      setContactEmail(session.profile.contact_email || '');
      setContactGithub(session.profile.contact_github || '');
      setContactLinkedin(session.profile.contact_linkedin || '');
      setContactDiscord(session.profile.contact_discord || '');
      setEarlyUpdates(session.profile.early_updates_opt_in ?? true);
    }
  }, [session, loading, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      await updateMyProfile(session.userId, {
        display_name: displayName.trim(),
        username: normalizeUsername(username),
        bio: bio.trim() || null,
        contact_email: contactEmail.trim() || null,
        contact_github: contactGithub.trim() || null,
        contact_linkedin: contactLinkedin.trim() || null,
        contact_discord: contactDiscord.trim() || null,
        early_updates_opt_in: earlyUpdates,
      });
      await refresh();
      setEditing(false);
      setStatusMsg({ type: 'ok', text: 'Profile updated successfully.' });
    } catch (err: any) {
      setStatusMsg({ type: 'err', text: err?.message || 'Could not save profile changes.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleUpdates = async () => {
    if (!session) return;
    const next = !earlyUpdates;
    setEarlyUpdates(next);
    try {
      await updateMyProfile(session.userId, { early_updates_opt_in: next });
      await refresh();
      setStatusMsg({
        type: 'ok',
        text: next
          ? 'Subscribed to early Rabinjathon updates & offers.'
          : 'Paused early Rabinjathon updates.',
      });
    } catch {
      setEarlyUpdates(!next);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/');
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-black">
        <Loader2 size={28} className="animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-[70vh] bg-black flex flex-col items-center justify-center px-4 text-center pb-24">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5">
          <User size={28} />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
          Your Builder Profile
        </h1>
        <p className="text-sm text-zinc-400 max-w-md mb-6 leading-relaxed">
          Sign in with Google or email to manage your unique username, team logo page, saved contacts, and early Rabinjathon updates.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300"
          >
            Create Account <ArrowRight size={15} />
          </Link>
          <Link
            href="/auth/login"
            className="px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm font-semibold text-white hover:border-cyan-400"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const profile = session.profile;
  const team = session.team;

  return (
    <div className="min-h-screen bg-black pb-28">
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-cyan-500/20 bg-gradient-to-b from-[#071022] to-black">
        <div className="pointer-events-none absolute -top-20 right-0 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="container-page py-8 sm:py-12 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative shrink-0 group">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                  id="profile-avatar-upload"
                />
                {session.avatarUrl ? (
                  <img
                    src={session.avatarUrl}
                    alt={profile?.display_name || 'Profile'}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-cyan-400/60 shadow-[0_0_25px_rgba(0,212,255,0.25)]"
                  />
                ) : (
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-cyan-500/30 to-blue-700/40 border-2 border-cyan-400/60 flex items-center justify-center font-display font-extrabold text-3xl text-white">
                    {(profile?.display_name || session.email || 'R').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                  title="Change profile photo"
                  aria-label="Change profile photo"
                  className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-cyan-400 text-black border-2 border-black flex items-center justify-center shadow-lg hover:bg-cyan-300 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                >
                  {uploadingAvatar ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                </button>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white truncate">
                    {profile?.display_name}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono">
                    <ShieldCheck size={11} /> Verified
                  </span>
                </div>
                <p className="font-mono text-sm text-cyan-400 mt-0.5">@{profile?.username}</p>
                {session.email && (
                  <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5 truncate">
                    <Mail size={12} /> {session.email}{' '}
                    <span className="text-[10px] text-zinc-600 font-mono">(private)</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-cyan-400 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <Edit3 size={15} />
                <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40 hover:bg-rose-950/70 text-xs sm:text-sm font-semibold text-rose-300 transition-colors cursor-pointer"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>

          {profile?.bio && !editing && (
            <p className="mt-4 text-sm text-zinc-300 max-w-2xl leading-relaxed">{profile.bio}</p>
          )}
        </div>
      </section>

      <div className="container-page py-8 space-y-6">
        {statusMsg && (
          <div
            className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
            }`}
          >
            {statusMsg.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 cols: Team Card or Edit Form */}
          <div className="lg:col-span-2 space-y-6">
            {editing ? (
              <form
                onSubmit={handleSave}
                className="rounded-3xl bg-[#050811] border border-cyan-500/30 p-5 sm:p-7 space-y-5"
              >
                <h2 className="font-display text-lg font-bold text-white">Edit Profile &amp; Optional Contact Links</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-zinc-400 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm font-mono text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">Short Bio</label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="What do you build? Skills, interests, or hackathon goals."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white resize-none"
                  />
                </div>

                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <p className="text-xs font-mono text-cyan-400">
                    Optional Public Contact Links (shown on your Team Page so builders can connect)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Public contact email (optional)"
                      className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                    />
                    <input
                      type="text"
                      value={contactDiscord}
                      onChange={(e) => setContactDiscord(e.target.value)}
                      placeholder="Discord username (optional)"
                      className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                    />
                    <input
                      type="text"
                      value={contactGithub}
                      onChange={(e) => setContactGithub(e.target.value)}
                      placeholder="GitHub profile URL (optional)"
                      className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                    />
                    <input
                      type="text"
                      value={contactLinkedin}
                      onChange={(e) => setContactLinkedin(e.target.value)}
                      placeholder="LinkedIn profile URL (optional)"
                      className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                  <span>Save Changes</span>
                </button>
              </form>
            ) : (
              /* My Team Card */
              <div className="rounded-3xl bg-[#050811] border border-cyan-500/25 p-5 sm:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <Users size={18} className="text-cyan-400" /> My Team Page
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 uppercase">
                    {profile?.role || 'member'}
                  </span>
                </div>

                {team ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-black border border-zinc-800">
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={team.logo_url}
                        alt={team.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-cyan-400/50 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold text-white truncate">{team.name}</h3>
                        <p className="text-xs font-mono text-cyan-400 truncate">@{team.username}</p>
                        {team.track && <p className="text-xs text-zinc-400 mt-0.5 truncate">{team.track}</p>}
                      </div>
                    </div>
                    <Link
                      href={`/team?u=${encodeURIComponent(team.username)}`}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300 shrink-0"
                    >
                      Open Team Page <ExternalLink size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-black border border-dashed border-zinc-800 text-center space-y-3">
                    <p className="text-sm text-zinc-400">You aren’t linked to a team yet.</p>
                    <Link
                      href="/onboarding"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-400 text-black font-bold text-xs"
                    >
                      Set Up Team <ArrowRight size={14} />
                    </Link>
                  </div>
                )}

                {/* Public Contact Links Snapshot */}
                <div className="pt-2 border-t border-zinc-900">
                  <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-2">
                    Public Contact Info (Teammates &amp; Builders)
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {profile?.contact_email && (
                      <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
                        {profile.contact_email}
                      </span>
                    )}
                    {profile?.contact_github && (
                      <a href={profile.contact_github} target="_blank" rel="noopener noreferrer" className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-300 hover:border-cyan-400">
                        GitHub ↗
                      </a>
                    )}
                    {profile?.contact_linkedin && (
                      <a href={profile.contact_linkedin} target="_blank" rel="noopener noreferrer" className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-300 hover:border-cyan-400">
                        LinkedIn ↗
                      </a>
                    )}
                    {profile?.contact_discord && (
                      <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono">
                        Discord: {profile.contact_discord}
                      </span>
                    )}
                    {!profile?.contact_email && !profile?.contact_github && !profile?.contact_linkedin && !profile?.contact_discord && (
                      <button
                        type="button"
                        onClick={() => setEditing(true)}
                        className="text-cyan-400 hover:underline font-mono text-xs cursor-pointer"
                      >
                        + Add optional contact links so teammates can reach you
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Col: Early Updates & Quick Links */}
          <div className="space-y-4">
            <div className="rounded-3xl bg-[#050811] border border-cyan-500/20 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display font-bold text-white text-sm">
                  <Bell size={16} className="text-cyan-400" /> Early Updates &amp; Offers
                </div>
                <button
                  type="button"
                  onClick={handleToggleUpdates}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                    earlyUpdates
                      ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40'
                      : 'bg-zinc-900 text-zinc-400 border border-zinc-700'
                  }`}
                >
                  {earlyUpdates ? 'ON' : 'OFF'}
                </button>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Receive early alerts for RABINJATHON events, round launches, and exclusive builder offers.
              </p>
            </div>

            <div className="rounded-3xl bg-[#050811] border border-zinc-800 p-5 space-y-2.5">
              <div className="text-xs font-mono text-zinc-500 uppercase tracking-wider mb-1">Quick Access</div>
              <Link
                href="/collections"
                className="flex items-center justify-between p-3 rounded-xl bg-black border border-zinc-800 hover:border-cyan-400/50 text-sm text-white transition-colors"
              >
                <span className="flex items-center gap-2.5"><Bookmark size={15} className="text-cyan-400" /> Saved Teams &amp; Contacts</span>
                <ArrowRight size={14} className="text-zinc-500" />
              </Link>
              <Link
                href="/events"
                className="flex items-center justify-between p-3 rounded-xl bg-black border border-zinc-800 hover:border-cyan-400/50 text-sm text-white transition-colors"
              >
                <span className="flex items-center gap-2.5"><Users size={15} className="text-cyan-400" /> Live Competitions</span>
                <ArrowRight size={14} className="text-zinc-500" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
