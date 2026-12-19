'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Bookmark, Users, UserPlus, Trash2, Mail, ExternalLink,
  Plus, X, Loader2, ArrowRight, Compass
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  fetchSavedTeams,
  toggleSaveTeam,
  fetchSavedContacts,
  addSavedContact,
  deleteSavedContact,
  type TeamWithMembers,
  type SavedContactRow,
} from '@/lib/projex-db';

export default function CollectionsPage() {
  const { session, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<'teams' | 'contacts'>('teams');
  const [savedTeams, setSavedTeams] = useState<TeamWithMembers[]>([]);
  const [contacts, setContacts] = useState<SavedContactRow[]>([]);
  const [loading, setLoading] = useState(false);

  // Add contact modal state
  const [showAdd, setShowAdd] = useState(false);
  const [cName, setCName] = useState('');
  const [cUsername, setCUsername] = useState('');
  const [cTeam, setCTeam] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cGithub, setCGithub] = useState('');
  const [cLinkedin, setCLinkedin] = useState('');
  const [cDiscord, setCDiscord] = useState('');
  const [cNotes, setCNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    if (!session?.userId) return;
    setLoading(true);
    const [t, c] = await Promise.all([
      fetchSavedTeams(session.userId),
      fetchSavedContacts(session.userId),
    ]);
    setSavedTeams(t);
    setContacts(c);
    setLoading(false);
  }, [session?.userId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleUnsaveTeam = async (teamId: string) => {
    if (!session?.userId) return;
    await toggleSaveTeam(session.userId, teamId);
    setSavedTeams((prev) => prev.filter((t) => t.id !== teamId));
  };

  const handleDeleteContact = async (id: string) => {
    await deleteSavedContact(id);
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.userId) return;
    setError('');
    setSaving(true);
    try {
      const created = await addSavedContact({
        userId: session.userId,
        displayName: cName,
        username: cUsername || null,
        teamName: cTeam || null,
        contactEmail: cEmail || null,
        contactGithub: cGithub || null,
        contactLinkedin: cLinkedin || null,
        contactDiscord: cDiscord || null,
        notes: cNotes || null,
      });
      setContacts((prev) => [created, ...prev]);
      setCName('');
      setCUsername('');
      setCTeam('');
      setCEmail('');
      setCGithub('');
      setCLinkedin('');
      setCDiscord('');
      setCNotes('');
      setShowAdd(false);
    } catch (err: any) {
      setError(err?.message || 'Could not save contact.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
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
          <Bookmark size={28} />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
          Your Private Collections
        </h1>
        <p className="text-sm text-zinc-400 max-w-md mb-6 leading-relaxed">
          Sign in to save your favorite hackathon teams and keep private builder contacts to reach out to for future competitions.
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

  return (
    <div className="min-h-screen bg-black pb-28">
      <div className="container-page py-8 sm:py-12 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 uppercase tracking-wider mb-1">
              <Bookmark size={13} /> Private Vault
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">Collections</h1>
            <p className="text-sm text-zinc-400 mt-1">
              Saved teams and hackathon player contacts — visible only to you.
            </p>
          </div>
          {tab === 'contacts' && (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300 w-fit cursor-pointer"
            >
              <Plus size={16} /> Add Player Contact
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="inline-flex p-1 rounded-2xl bg-[#050811] border border-zinc-800">
          <button
            type="button"
            onClick={() => setTab('teams')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              tab === 'teams' ? 'bg-cyan-400 text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Users size={15} /> Saved Teams ({savedTeams.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('contacts')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              tab === 'contacts' ? 'bg-cyan-400 text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <UserPlus size={15} /> Player Contacts ({contacts.length})
          </button>
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 size={26} className="animate-spin text-cyan-400" />
          </div>
        ) : tab === 'teams' ? (
          savedTeams.length === 0 ? (
            <div className="max-w-lg mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-zinc-800 text-center space-y-4">
              <Users size={28} className="mx-auto text-zinc-600" />
              <h2 className="font-display text-lg font-bold text-white">No saved teams yet</h2>
              <p className="text-sm text-zinc-400">
                Explore participating teams and tap the bookmark icon to save them here.
              </p>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300"
              >
                <Compass size={15} /> Explore Teams
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedTeams.map((t) => (
                <div
                  key={t.id}
                  className="p-5 rounded-2xl bg-[#050811] border border-zinc-800 hover:border-cyan-500/40 transition-colors space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <Link href={`/team?u=${encodeURIComponent(t.username)}`} className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={t.logo_url}
                        alt={t.name}
                        className="w-12 h-12 rounded-xl object-cover border border-cyan-500/30 shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-white text-sm truncate">{t.name}</h3>
                        <p className="text-xs font-mono text-cyan-400 truncate">@{t.username}</p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleUnsaveTeam(t.id)}
                      className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-900 cursor-pointer"
                      aria-label="Remove saved team"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-900 text-xs">
                    <span className="text-zinc-400">{t.memberCount} {t.memberCount === 1 ? 'member' : 'members'}</span>
                    <Link href={`/team?u=${encodeURIComponent(t.username)}`} className="text-cyan-400 font-mono font-bold hover:underline">
                      Open Team →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : contacts.length === 0 ? (
          <div className="max-w-lg mx-auto py-16 px-6 rounded-3xl bg-[#050811] border border-dashed border-zinc-800 text-center space-y-4">
            <UserPlus size={28} className="mx-auto text-zinc-600" />
            <h2 className="font-display text-lg font-bold text-white">No player contacts saved</h2>
            <p className="text-sm text-zinc-400">
              Save teammates or rival builders directly from any Team Page, or add a contact manually for future hackathons.
            </p>
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300 cursor-pointer"
            >
              <Plus size={15} /> Add First Contact
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-2xl bg-[#050811] border border-zinc-800 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-white text-base truncate">{c.display_name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono mt-0.5">
                      {c.username && <span className="text-cyan-400">@{c.username}</span>}
                      {c.team_name && <span className="text-zinc-500">• {c.team_name}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteContact(c.id)}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-900 cursor-pointer"
                    aria-label="Delete contact"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                {c.notes && <p className="text-xs text-zinc-400 leading-relaxed">{c.notes}</p>}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-900 text-xs">
                  {c.contact_email && (
                    <a
                      href={`mailto:${c.contact_email}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-cyan-400"
                    >
                      <Mail size={12} /> Email
                    </a>
                  )}
                  {c.contact_github && (
                    <a
                      href={c.contact_github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-cyan-400"
                    >
                      <ExternalLink size={12} /> GitHub
                    </a>
                  )}
                  {c.contact_linkedin && (
                    <a
                      href={c.contact_linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-cyan-400"
                    >
                      <ExternalLink size={12} /> LinkedIn
                    </a>
                  )}
                  {c.contact_discord && (
                    <span className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 font-mono">
                      Discord: {c.contact_discord}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Contact Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-[#050811] border border-cyan-500/40 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-display text-lg font-bold text-white">Add Player Contact</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>
            {error && <p className="text-xs text-rose-400">{error}</p>}
            <form onSubmit={handleAddContact} className="space-y-3">
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Player full name *"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={cUsername}
                  onChange={(e) => setCUsername(e.target.value)}
                  placeholder="@username"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs font-mono text-white"
                />
                <input
                  type="text"
                  value={cTeam}
                  onChange={(e) => setCTeam(e.target.value)}
                  placeholder="Team name"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                />
              </div>
              <input
                type="email"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder="Email (optional)"
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={cGithub}
                  onChange={(e) => setCGithub(e.target.value)}
                  placeholder="GitHub URL"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                />
                <input
                  type="text"
                  value={cLinkedin}
                  onChange={(e) => setCLinkedin(e.target.value)}
                  placeholder="LinkedIn URL"
                  className="w-full px-3 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={cDiscord}
                onChange={(e) => setCDiscord(e.target.value)}
                placeholder="Discord handle (optional)"
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white"
              />
              <textarea
                rows={2}
                value={cNotes}
                onChange={(e) => setCNotes(e.target.value)}
                placeholder="Skills or notes (e.g. Great ML engineer from Rabinjathon)"
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-xs text-white resize-none"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving…' : 'Save Contact'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
