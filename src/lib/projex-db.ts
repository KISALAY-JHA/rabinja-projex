// ============================================================
// RABINJA PROJEX — Production Supabase Auth, Teams & Live Data
// Zero fake users, zero fake teams, zero fake winners.
// ============================================================

import { createClient, isSupabaseConfigured } from './supabase/client';
import { GLOBAL_EVENTS_LIST, type GlobalEventItem } from './global-events-data';
import type { Database } from './supabase/database.types';

export type TeamRow = Database['public']['Tables']['teams']['Row'];
export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type RoundWinnerRow = Database['public']['Tables']['round_winners']['Row'];
export type SavedContactRow = Database['public']['Tables']['saved_contacts']['Row'];
export type RabinjathonUpdateRow = Database['public']['Tables']['rabinjathon_updates']['Row'];
export type MediaItemRow = Database['public']['Tables']['media_items']['Row'];

export interface TeamWithMembers extends TeamRow {
  members: ProfileRow[];
  memberCount: number;
}

export interface SessionState {
  userId: string;
  email: string | null;
  avatarUrl: string | null;
  profile: ProfileRow | null;
  team: TeamRow | null;
}

// ── Validation Helpers (Safety First) ──

export function normalizeUsername(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 24);
}

export function normalizeTeamUsername(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);
}

const RESERVED_EXACT = new Set([
  'rabinja',
  'rabinjasquad',
  'rabinjaprojex',
  'rabinjalabs',
  'admin',
  'administrator',
  'moderator',
  'support',
  'official',
]);

export function isReservedName(value: string): boolean {
  const collapsed = (value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!collapsed) return false;
  return collapsed.includes('rabinjathon') || RESERVED_EXACT.has(collapsed);
}

export function validateUserUsername(username: string): string | null {
  if (!/^[a-z0-9_]{3,24}$/.test(username)) {
    return 'Username must be 3–24 characters using only lowercase letters, numbers, or underscores.';
  }
  if (isReservedName(username)) {
    return 'That username is reserved and cannot be used.';
  }
  return null;
}

export function validateTeamUsername(username: string): string | null {
  if (!/^[a-z0-9_-]{2,32}$/.test(username)) {
    return 'Team username must be 2–32 characters using lowercase letters, numbers, hyphens, or underscores.';
  }
  if (isReservedName(username)) {
    return 'That team username is reserved and cannot be used.';
  }
  return null;
}

export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const ALLOWED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB

export function validateLogoFile(file: File): string | null {
  if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
    return 'Team logo must be a PNG, JPG, or WebP image.';
  }
  if (file.size > MAX_LOGO_BYTES) {
    return 'Team logo must be 2 MB or smaller.';
  }
  return null;
}

// ── Auth Helpers ──

export async function signInWithGoogle() {
  const supabase = createClient();
  if (!supabase) {
    throw new Error('Authentication service is not configured yet. Please add Supabase keys.');
  }
  const redirectTo = `${window.location.origin}/auth/callback`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });
  if (error) throw error;
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = createClient();
  if (!supabase) {
    throw new Error('Authentication service is not configured yet.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw error;
  return data;
}

export async function signUpWithEmail(email: string, password: string) {
  const supabase = createClient();
  if (!supabase) {
    throw new Error('Authentication service is not configured yet.');
  }
  const redirectTo = `${window.location.origin}/auth/callback`;
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      emailRedirectTo: redirectTo,
    },
  });
  if (error) throw error;
  return data;
}

export async function signOutUser() {
  const supabase = createClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchSessionState(): Promise<SessionState | null> {
  const supabase = createClient();
  if (!supabase) return null;

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) return null;

  const user = session.user;
  const { data: profile } = await (supabase.from('profiles') as any)
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  let team: TeamRow | null = null;
  if (profile?.team_id) {
    const { data: teamData } = await (supabase.from('teams') as any)
      .select('*')
      .eq('id', profile.team_id)
      .maybeSingle();
    team = teamData || null;
  }

  return {
    userId: user.id,
    email: user.email || null,
    avatarUrl: profile?.avatar_url || (user.user_metadata?.avatar_url as string) || null,
    profile: profile || null,
    team,
  };
}

// ── Storage: Custom Profile Avatar Upload ──

export async function uploadProfileAvatar(userId: string, file: File): Promise<string> {
  const err = validateLogoFile(file);
  if (err) throw new Error(err.replace('Team logo', 'Profile photo'));

  const supabase = createClient();
  if (!supabase) throw new Error('Storage service is not configured yet.');

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('profile-avatars')
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('profile-avatars').getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Could not obtain uploaded profile photo URL.');
  }
  return data.publicUrl;
}

// ── Storage: Mandatory Team Logo Upload ──

export async function uploadTeamLogo(userId: string, file: File): Promise<string> {
  const err = validateLogoFile(file);
  if (err) throw new Error(err);

  const supabase = createClient();
  if (!supabase) throw new Error('Storage service is not configured yet.');

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const path = `${userId}/logo-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('team-logos')
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('team-logos').getPublicUrl(path);
  if (!data?.publicUrl) {
    throw new Error('Could not obtain uploaded team logo URL.');
  }
  return data.publicUrl;
}

// ── Teams API ──

export async function searchTeams(query: string): Promise<TeamRow[]> {
  const supabase = createClient();
  if (!supabase) return [];

  const q = query.trim();
  let req = (supabase.from('teams') as any)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20);

  if (q) {
    const clean = q.replace(/[%_]/g, '').replace(/^@+/, '');
    req = req.or(`name.ilike.%${clean}%,username.ilike.%${clean}%`);
  }

  const { data, error } = await req;
  if (error) return [];
  return (data || []) as TeamRow[];
}

export async function fetchAllTeamsWithCounts(): Promise<TeamWithMembers[]> {
  const supabase = createClient();
  if (!supabase) return [];

  const { data: teams, error } = await (supabase.from('teams') as any)
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !teams || teams.length === 0) return [];

  const { data: members } = await (supabase.from('profiles') as any)
    .select('*')
    .not('team_id', 'is', null);

  const memberList = (members || []) as ProfileRow[];

  return (teams as TeamRow[]).map((team) => {
    const teamMembers = memberList.filter((m) => m.team_id === team.id);
    return {
      ...team,
      members: teamMembers,
      memberCount: teamMembers.length,
    };
  });
}

export async function fetchTeamByUsername(username: string): Promise<TeamWithMembers | null> {
  const supabase = createClient();
  if (!supabase) return null;

  const clean = normalizeTeamUsername(username);
  if (!clean) return null;

  const { data: team, error } = await (supabase.from('teams') as any)
    .select('*')
    .eq('username', clean)
    .maybeSingle();

  if (error || !team) return null;

  const { data: members } = await (supabase.from('profiles') as any)
    .select('*')
    .eq('team_id', team.id)
    .order('created_at', { ascending: true });

  const memberList = (members || []) as ProfileRow[];
  return {
    ...(team as TeamRow),
    members: memberList,
    memberCount: memberList.length,
  };
}

export async function setTeamRabinjathonFlag(teamId: string, participating: boolean): Promise<void> {
  const supabase = createClient();
  if (!supabase) throw new Error('Backend service is not configured yet.');
  const { error } = await (supabase.from('teams') as any)
    .update({ is_rabinjathon_prime_1: participating })
    .eq('id', teamId);
  if (error) throw error;
}

export async function fetchMediaItems(): Promise<MediaItemRow[]> {
  const supabase = createClient();
  if (!supabase) return [];
  try {
    const { data, error } = await (supabase.from('media_items') as any)
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as MediaItemRow[];
  } catch {
    return [];
  }
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) return true;
  const { data } = await (supabase.from('profiles') as any)
    .select('id')
    .eq('username', username)
    .maybeSingle();
  return !data;
}

export async function isTeamUsernameAvailable(teamUsername: string): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) return true;
  const { data } = await (supabase.from('teams') as any)
    .select('id')
    .eq('username', teamUsername)
    .maybeSingle();
  return !data;
}

export async function completeOnboarding(params: {
  userId: string;
  displayName: string;
  username: string;
  avatarUrl?: string | null;
  teamMode: 'create' | 'join';
  existingTeamId?: string;
  newTeam?: {
    name: string;
    username: string;
    logoFile: File;
    bio?: string;
    track?: string;
  };
  earlyUpdatesOptIn?: boolean;
}): Promise<{ profile: ProfileRow; team: TeamRow }> {
  const supabase = createClient();
  if (!supabase) throw new Error('Backend service is not configured yet.');

  const cleanUser = normalizeUsername(params.username);
  const userErr = validateUserUsername(cleanUser);
  if (userErr) throw new Error(userErr);

  const cleanDisplay = params.displayName.trim();
  if (cleanDisplay.length < 2) throw new Error('Please enter your full name (at least 2 characters).');
  if (isReservedName(cleanDisplay)) {
    throw new Error('That name is reserved and cannot be used.');
  }

  let team: TeamRow;

  if (params.teamMode === 'join') {
    if (!params.existingTeamId) throw new Error('Please select an existing team to join.');
    const { data: found, error } = await (supabase.from('teams') as any)
      .select('*')
      .eq('id', params.existingTeamId)
      .single();
    if (error || !found) throw new Error('Selected team could not be found.');
    team = found as TeamRow;
  } else {
    if (!params.newTeam) throw new Error('Please fill in your team details.');
    const cleanTeamUser = normalizeTeamUsername(params.newTeam.username);
    const teamErr = validateTeamUsername(cleanTeamUser);
    if (teamErr) throw new Error(teamErr);

    const cleanTeamName = params.newTeam.name.trim();
    if (cleanTeamName.length < 2) throw new Error('Please enter a team name (at least 2 characters).');
    if (isReservedName(cleanTeamName)) {
      throw new Error('That team name is reserved and cannot be used.');
    }

    if (!params.newTeam.logoFile) {
      throw new Error('Uploading a team logo is mandatory.');
    }

    const available = await isTeamUsernameAvailable(cleanTeamUser);
    if (!available) {
      throw new Error(`Team handle @${cleanTeamUser} is already taken. Search and join it or pick another handle.`);
    }

    const logoUrl = await uploadTeamLogo(params.userId, params.newTeam.logoFile);

    const { data: createdTeam, error: teamError } = await (supabase.from('teams') as any)
      .insert({
        name: cleanTeamName,
        username: cleanTeamUser,
        logo_url: logoUrl,
        bio: params.newTeam.bio?.trim() || null,
        track: params.newTeam.track?.trim() || null,
        created_by: params.userId,
      })
      .select('*')
      .single();

    if (teamError) {
      if (teamError.code === '23505') {
        throw new Error(`Team handle @${cleanTeamUser} already exists.`);
      }
      throw teamError;
    }
    team = createdTeam as TeamRow;
  }

  const { data: profile, error: profileError } = await (supabase.from('profiles') as any)
    .upsert({
      id: params.userId,
      display_name: cleanDisplay,
      username: cleanUser,
      avatar_url: params.avatarUrl || null,
      team_id: team.id,
      role: params.teamMode === 'create' ? 'lead' : 'member',
      early_updates_opt_in: params.earlyUpdatesOptIn ?? true,
      onboarding_completed: true,
    })
    .select('*')
    .single();

  if (profileError) {
    if (profileError.code === '23505') {
      throw new Error(`Username @${cleanUser} is already taken. Please choose another.`);
    }
    throw profileError;
  }

  return { profile: profile as ProfileRow, team };
}

export async function updateMyProfile(
  userId: string,
  updates: Partial<{
    display_name: string;
    username: string;
    avatar_url: string | null;
    bio: string | null;
    contact_email: string | null;
    contact_github: string | null;
    contact_linkedin: string | null;
    contact_discord: string | null;
    early_updates_opt_in: boolean;
    team_id: string | null;
  }>
): Promise<ProfileRow> {
  const supabase = createClient();
  if (!supabase) throw new Error('Backend service is not configured yet.');

  const payload = { ...updates };
  if (payload.username) {
    const clean = normalizeUsername(payload.username);
    const err = validateUserUsername(clean);
    if (err) throw new Error(err);
    payload.username = clean;
  }
  if (payload.display_name && isReservedName(payload.display_name)) {
    throw new Error('That name is reserved and cannot be used.');
  }
  if (payload.contact_github) {
    payload.contact_github = sanitizeExternalUrl(payload.contact_github);
  }
  if (payload.contact_linkedin) {
    payload.contact_linkedin = sanitizeExternalUrl(payload.contact_linkedin);
  }

  const { data, error } = await (supabase.from('profiles') as any)
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('That username is already taken.');
    }
    throw error;
  }
  return data as ProfileRow;
}

// ── Live Competitions (Supabase + Realtime) ──

function mapCompetitionRow(row: any): GlobalEventItem {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    organizer: row.organizer,
    country: row.country,
    countryCode: row.country_code,
    flag: row.flag,
    logo: row.logo_url || '/logo.png',
    mode: row.mode,
    status: row.status,
    teamSize: row.team_size,
    domain: row.domain,
    registrationDeadline: row.registration_deadline,
    dates: row.dates,
    prize: row.prize,
    brief: row.brief,
    description: row.description,
    externalUrl: row.external_url,
    isRabinjaOfficial: Boolean(row.is_rabinja_official),
    rounds: Array.isArray(row.rounds) ? row.rounds : undefined,
    eligibility: Array.isArray(row.eligibility) ? row.eligibility : undefined,
    rules: Array.isArray(row.rules) ? row.rules : undefined,
    updatedAt: row.updated_at,
  };
}

export async function fetchCompetitions(): Promise<{ events: GlobalEventItem[]; isLive: boolean }> {
  if (!isSupabaseConfigured()) {
    return { events: GLOBAL_EVENTS_LIST, isLive: false };
  }
  const supabase = createClient();
  if (!supabase) return { events: GLOBAL_EVENTS_LIST, isLive: false };

  try {
    const { data, error } = await (supabase.from('competitions') as any)
      .select('*')
      .order('is_rabinja_official', { ascending: false })
      .order('updated_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return { events: GLOBAL_EVENTS_LIST, isLive: false };
    }
    return { events: data.map(mapCompetitionRow), isLive: true };
  } catch {
    return { events: GLOBAL_EVENTS_LIST, isLive: false };
  }
}

export function subscribeToTable(table: string, onChange: () => void): () => void {
  const supabase = createClient();
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`realtime-${table}-${Math.random().toString(36).slice(2, 8)}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
      onChange();
    })
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

// ── Round Winners (Zero fake data) ──

export async function fetchRoundWinners(): Promise<RoundWinnerRow[]> {
  const supabase = createClient();
  if (!supabase) return [];

  try {
    const { data, error } = await (supabase.from('round_winners') as any)
      .select('*')
      .order('round_number', { ascending: false })
      .order('rank', { ascending: true });

    if (error || !data) return [];
    return data as RoundWinnerRow[];
  } catch {
    return [];
  }
}

// ── Rabinjathon Early Updates & Offers ──

export async function fetchRabinjathonUpdates(): Promise<RabinjathonUpdateRow[]> {
  const supabase = createClient();
  if (!supabase) return [];

  try {
    const { data, error } = await (supabase.from('rabinjathon_updates') as any)
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as RabinjathonUpdateRow[];
  } catch {
    return [];
  }
}

// ── Collections: Saved Teams ──

export async function fetchSavedTeamIds(userId: string): Promise<string[]> {
  const supabase = createClient();
  if (!supabase || !userId) return [];

  const { data, error } = await (supabase.from('saved_teams') as any)
    .select('team_id')
    .eq('user_id', userId);

  if (error || !data) return [];
  return data.map((r: any) => r.team_id as string);
}

export async function fetchSavedTeams(userId: string): Promise<TeamWithMembers[]> {
  const ids = await fetchSavedTeamIds(userId);
  if (ids.length === 0) return [];
  const all = await fetchAllTeamsWithCounts();
  return all.filter((t) => ids.includes(t.id));
}

export async function toggleSaveTeam(userId: string, teamId: string): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) throw new Error('Backend service is not configured yet.');

  const { data: existing } = await (supabase.from('saved_teams') as any)
    .select('id')
    .eq('user_id', userId)
    .eq('team_id', teamId)
    .maybeSingle();

  if (existing) {
    await (supabase.from('saved_teams') as any).delete().eq('id', existing.id);
    return false;
  } else {
    const { error } = await (supabase.from('saved_teams') as any).insert({
      user_id: userId,
      team_id: teamId,
    });
    if (error) throw error;
    return true;
  }
}

// ── Collections: Saved Hackathon Player Contacts ──

export async function fetchSavedContacts(userId: string): Promise<SavedContactRow[]> {
  const supabase = createClient();
  if (!supabase || !userId) return [];

  const { data, error } = await (supabase.from('saved_contacts') as any)
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as SavedContactRow[];
}

export async function addSavedContact(payload: {
  userId: string;
  contactProfileId?: string | null;
  displayName: string;
  username?: string | null;
  teamName?: string | null;
  contactEmail?: string | null;
  contactGithub?: string | null;
  contactLinkedin?: string | null;
  contactDiscord?: string | null;
  notes?: string | null;
}): Promise<SavedContactRow> {
  const supabase = createClient();
  if (!supabase) throw new Error('Backend service is not configured yet.');

  const cleanName = payload.displayName.trim();
  if (!cleanName) throw new Error('Contact name is required.');

  const { data, error } = await (supabase.from('saved_contacts') as any)
    .insert({
      user_id: payload.userId,
      contact_profile_id: payload.contactProfileId || null,
      display_name: cleanName,
      username: payload.username?.trim().replace(/^@+/, '') || null,
      team_name: payload.teamName?.trim() || null,
      contact_email: payload.contactEmail?.trim() || null,
      contact_github: sanitizeExternalUrl(payload.contactGithub),
      contact_linkedin: sanitizeExternalUrl(payload.contactLinkedin),
      contact_discord: payload.contactDiscord?.trim() || null,
      notes: payload.notes?.trim() || null,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as SavedContactRow;
}

export async function deleteSavedContact(contactId: string): Promise<void> {
  const supabase = createClient();
  if (!supabase) return;
  await (supabase.from('saved_contacts') as any).delete().eq('id', contactId);
}
