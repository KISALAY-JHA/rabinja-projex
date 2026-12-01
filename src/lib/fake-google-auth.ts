// ============================================================
// RABINJA PROJEX — Fake Google Auth Accounts & Rabinjathon Certificates
// Provides 3 instant Google test accounts (Account 1, 2, 3)
// Each account maps to a distinct Rabinjathon: Prime Edition 1.0 certificate.
// ============================================================

import type { AuthUser } from './api-client';

export interface RabinjathonCertificate {
  certificateId: string;
  tier: 'winner' | 'runner-up' | 'special-mention' | 'participant';
  awardTitle: string;
  rankLabel: string;
  recipientName: string;
  email: string;
  teamName: string;
  projectTitle: string;
  projectSlug: string;
  eventName: string;
  issuedDate: string;
  remarks: string;
}

export interface FakeGoogleAccountPreset {
  accountNumber: 1 | 2 | 3;
  accountLabel: string;
  badgeText: string;
  accentColor: 'amber' | 'cyan' | 'emerald';
  user: AuthUser;
  certificate: RabinjathonCertificate;
}

export const FAKE_GOOGLE_ACCOUNTS: FakeGoogleAccountPreset[] = [
  {
    accountNumber: 1,
    accountLabel: 'Account 1',
    badgeText: '1st Place Winner',
    accentColor: 'amber',
    user: {
      id: 'google_acc_1',
      phone: 'aarav.sharma@gmail.com',
      email: 'aarav.sharma@gmail.com',
      displayName: 'Aarav Sharma',
      username: 'aarav_prime1',
      teamName: 'Team AetherGrid',
      role: 'user',
      isVerified: true,
      provider: 'google-demo',
      accountLabel: 'Account 1',
      avatarColor: 'from-amber-500 to-orange-600',
    },
    certificate: {
      certificateId: 'RAB-P1-WIN-001',
      tier: 'winner',
      awardTitle: 'CERTIFICATE OF EXCELLENCE — 1ST PLACE WINNER',
      rankLabel: '1st Place Winner 🏆',
      recipientName: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      teamName: 'Team AetherGrid',
      projectTitle: 'AetherGrid Mesh',
      projectSlug: 'aethergrid-mesh',
      eventName: 'RABINJATHON: Prime Edition 1.0',
      issuedDate: '05 Feb 2027',
      remarks:
        'Awarded 1st Place for engineering an off-grid decentralized disaster mesh communicator with 99.4% packet delivery across all 3 evaluation rounds.',
    },
  },
  {
    accountNumber: 2,
    accountLabel: 'Account 2',
    badgeText: '2nd Place Runner-Up',
    accentColor: 'cyan',
    user: {
      id: 'google_acc_2',
      phone: 'priya.nair@gmail.com',
      email: 'priya.nair@gmail.com',
      displayName: 'Priya Nair',
      username: 'priya_finalist',
      teamName: 'Team MediPulse',
      role: 'user',
      isVerified: true,
      provider: 'google-demo',
      accountLabel: 'Account 2',
      avatarColor: 'from-cyan-500 to-blue-600',
    },
    certificate: {
      certificateId: 'RAB-P1-RUN-002',
      tier: 'runner-up',
      awardTitle: 'CERTIFICATE OF MERIT — 2ND PLACE RUNNER-UP',
      rankLabel: '2nd Place Runner-Up 🥈',
      recipientName: 'Priya Nair',
      email: 'priya.nair@gmail.com',
      teamName: 'Team MediPulse',
      projectTitle: 'MediPulse Edge',
      projectSlug: 'medipulse-edge',
      eventName: 'RABINJATHON: Prime Edition 1.0',
      issuedDate: '05 Feb 2027',
      remarks:
        'Awarded 2nd Place Runner-Up for building an offline-first rural triage & ECG anomaly detector verified on low-cost edge hardware.',
    },
  },
  {
    accountNumber: 3,
    accountLabel: 'Account 3',
    badgeText: 'Official Participant',
    accentColor: 'emerald',
    user: {
      id: 'google_acc_3',
      phone: 'rohan.verma@gmail.com',
      email: 'rohan.verma@gmail.com',
      displayName: 'Rohan Verma',
      username: 'rohan_builder',
      teamName: 'Team SolarSense',
      role: 'user',
      isVerified: true,
      provider: 'google-demo',
      accountLabel: 'Account 3',
      avatarColor: 'from-emerald-500 to-teal-600',
    },
    certificate: {
      certificateId: 'RAB-P1-PART-003',
      tier: 'participant',
      awardTitle: 'CERTIFICATE OF PARTICIPATION — OFFICIAL FINALIST',
      rankLabel: 'Official Participant 📜',
      recipientName: 'Rohan Verma',
      email: 'rohan.verma@gmail.com',
      teamName: 'Team SolarSense',
      projectTitle: 'SolarSense Microgrid',
      projectSlug: 'solarsense-microgrid',
      eventName: 'RABINJATHON: Prime Edition 1.0',
      issuedDate: '05 Feb 2027',
      remarks:
        'Awarded for successfully developing, documenting, and presenting a working prototype across Rabinjathon: Prime Edition 1.0.',
    },
  },
];

export function getCertificateForUser(user: AuthUser | null): RabinjathonCertificate | null {
  if (!user) return null;

  const preset = FAKE_GOOGLE_ACCOUNTS.find(
    (acc) => acc.user.id === user.id || (user.email && acc.user.email === user.email)
  );
  if (preset) {
    return preset.certificate;
  }

  // Fallback certificate for any custom demo Google account
  const suffix = (user.id || '999').replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '004';
  return {
    certificateId: `RAB-P1-PART-${suffix}`,
    tier: 'participant',
    awardTitle: 'CERTIFICATE OF PARTICIPATION',
    rankLabel: 'Official Participant 📜',
    recipientName: user.displayName || 'RABINJA Builder',
    email: user.email || user.phone || 'builder@gmail.com',
    teamName: user.teamName || 'Independent Innovator',
    projectTitle: 'Rabinjathon Prime 1.0 Submission',
    projectSlug: 'aethergrid-mesh',
    eventName: 'RABINJATHON: Prime Edition 1.0',
    issuedDate: '05 Feb 2027',
    remarks:
      'Awarded in recognition of active participation and prototype innovation in RABINJATHON: Prime Edition 1.0.',
  };
}
