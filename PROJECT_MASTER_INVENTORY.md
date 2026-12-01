# RABINJA Projex — Master Feature Inventory & Phased Build Blueprint

> **Purpose of this file**: Permanent, complete record of every route, feature, workflow, component, data model, auth gate, and side-app currently in the repository *before* removing/parking features for the slow-burn phased rebuild.

---

## 1. Repository & Workspace Overview

| App / Folder | Role | Tech Stack | Entry / Config |
|---|---|---|---|
| `rabinja-projex/` | Main public web app & PWA | Next.js 16.2.6 (`output: "export"`), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Supabase JS/SSR | `rabinja-projex/package.json`, `next.config.ts`, `wrangler.jsonc` |
| `projex-studio/` | Isolated Admin CMS & Jury Scoring Console (port 3001) | Next.js 16.2.6, React 19, Tailwind CSS v4 | `projex-studio/src/app/page.tsx` |
| `supabase/schema.sql` | PostgreSQL schema + RLS + 8 seeded RABINJA projects | PostgreSQL / Supabase | `rabinja-projex/supabase/schema.sql` |

---

## 2. Global App Shell, Navigation & Ambient UX (`rabinja-projex`)

- **Root Layout (`src/app/layout.tsx`)**: Dark cyber-neon HUD theme, Google Fonts (`Chakra Petch`, `Orbitron`, `Rajdhani`, `Share Tech Mono`), PWA metadata & `/manifest.json`, optional Google AdSense script.
- **Intro Splash (`src/components/layout/LogoIntroSplash.tsx`)**: Full-screen `/intro.mp4` splash with "Skip" and "Skip Forever" (`rabinja_disable_intro` in `localStorage`).
- **PWA Installer (`src/components/layout/InstallPwaPrompt.tsx`)**: Registers `/sw.js`, handles `beforeinstallprompt` (Android/Desktop) and iOS Safari instructions (`rabinja_pwa_dismissed`).
- **Top Header (`src/components/layout/Header.tsx`)**:
  - Brand logo (`/logo.png` -> `/`)
  - Desktop nav: `Explore` (`/explore`), `Events` (`/events`), `Open Café` (`/discuss`), `NEX AI` (`/nex` with `/nex-ai.mp4` orb), `Docs` (`/docs` — *currently missing route*)
  - Action icons: Search (`/explore?focus=search`), Notifications bell (`/profile?tab=activity` — *tab mismatch*), Share Projex Card (`ShareProjexModal`), Browse Grid (`BrowseModal`), More Menu (`MoreMenuModal`), Auth Pill / Sign In button.
- **Mobile Bottom Navigation (`src/components/layout/MobileNav.tsx`)**: 5-tab bar: `Explore`, `Events`, floating center `NEX AI` orb, `Collections`, `Profile`.
- **Browse Modal (`src/components/layout/BrowseModal.tsx`)**: Quick links to Trending, NEX Top 100, Hackathons, 6 Tracks & Domains, and 4 Special Highlights.
- **More Menu Modal (`src/components/layout/MoreMenuModal.tsx`)**: Account card / Sign-in prompt, Open Innovation Café, My Profile, Submissions, Profile Health, Settings, Logout, Info & Legal links.
- **Floating Companion (`src/components/anime/AnimeFloatingCompanion.tsx`)**: "RABINJA OPERATOR / UNIT: CYBER RABBIT // 01" floating quick-nav widget (`rabinja_hide_companion`).
- **Footer (`src/components/layout/Footer.tsx`)**: Platform, Community, and Company links, WhatsApp group link, `rabinjasquad.in`, `rabinjathon@gmail.com`.

---

## 3. Active Pages & Features (`rabinja-projex/src/app/`)

### A. Homepage (`/`, `src/app/page.tsx`)
1. **Hero Section**: Rabinjathon Prime 1 live pill badge, headline *"Where Innovation Gets Recognized"*, English & Hindi global positioning, CTAs to `/explore` and `/events`, 3 trust indicators.
2. **Live Event Banner**: *Rabinjathon: Prime 1* overview, poster, Unstop registration link, 3 round date cards (`1 Jan 2027`, `15 Jan 2027`, `31 Jan 2027`).
3. **Platform Pillars**: 4 cards (Discover Projects, Live Hackathons, NEX AI Evaluation, Authentic Community).
4. **Official Brand Projects Grid**: Displays first 6 projects from `SAMPLE_PROJECTS`.
5. **NEX AI Teaser Banner**: CTA to `/nex` and `/explore`.

### B. Explore Repository (`/explore`, `src/app/explore/page.tsx`)
1. **Header Banner**: "RABINJA LABS // OFFICIAL REPOSITORY" with "Create Profile Free →" link.
2. **Search Input**: Filters by title, subtitle, team name, tags, or tech stack.
3. **Segment Tabs**: `⭐ RABINJA Originals`, `All Projects`, `Most Voted`, `Rabinjathon 2026`.
4. **Domain Track Chips**: `All Tracks`, `RABINJA Original`, `Hardware & IoT`, `Health & Mind`, `FinTech`, `Social & Neural`, `IP & Security`.
5. **Most Interested Hero (`MostInterestedHero.tsx`)**: Highlighted project spotlight (shown outside `rabinja_brand` tab when search is empty).
6. **Project Grid (`MobileProjectCard.tsx`)**: 2-col mobile / 4-col desktop cards with thumbnail, badge, bookmark toggle (`rabinja_saved_projects`), team badge, and quick vote button (*currently redirects to `/auth/signup` if unauthenticated*).
7. **Seeded Catalog (`src/lib/sample-data.ts`)**: 7 active projects (`Projex`, `Therapist`, `Smart Desk`, `Pet Shield`, `Soul Met`, `Idea Vault`, `My True Companion`). *Note: `rab-005` (`Investra`) is in `supabase/schema.sql` but omitted from `sample-data.ts`.*

### C. Project Detail Page (`/explore/[slug]`, `src/app/explore/[slug]/ProjectDetailClient.tsx`)
1. **Project Header**: RABINJA Original badge, category, team attribution, verified vote count, average star rating, technical inquiry count.
2. **Action Panel**:
   - **Vote Button** (`apiToggleVote`) — *auth-gated*
   - **Demo URL** external link
   - **Share Card** (`ShareProjexModal`)
   - **Financial Support** (`SupportProjectModal` — Razorpay, PayPal, Direct UPI VPA; logged to `rabinja_project_donations`)
   - **Stress Test with NEX AI** (`/nex?project=[slug]`)
   - **Government Showcase Pathway** (`GovtShowcaseModal` — submits dossier to `rabinja_govt_showcase_requests` + `mailto:rabinjathon@gmail.com`) — *auth-gated*
3. **4 Content Tabs**:
   - `Overview`: Description, Engineering Stack chips, Ecosystem Domains, sidebar card + `AdSlot`.
   - `Community Ratings`: Consensus score card + 1–5 star selector & written review (`apiSubmitRating`) — *auth-gated*.
   - `Discussions`: Technical inquiries list + new inquiry creation (`apiCreateDiscussion`) — *auth-gated*.
   - `Comments`: Verified comments feed + post comment form (`apiPostComment`) — *auth-gated*.

### D. Events & Global Hackathons (`/events`, `src/app/events/page.tsx`)
1. **View 1 — Rabinjathon: Prime 1 Arena**:
   - Official badges (Registration Open, ₹10,000 Prize Pool, Global, English & Hindi, Online, 1–4 members).
   - 3-Round timeline with live date status (`upcoming` / `open` / `closed`).
   - Eligibility criteria grid & Rules & Integrity Policy.
   - Sticky registration sidebar (Unstop link, Official WhatsApp group link, key dates).
2. **View 2 — Explore More Events Directory (`src/lib/global-events-data.ts`)**:
   - Search bar + Format filter (`All Modes`, `Online`, `In-Person`, `Hybrid`).
   - 8 Country filter boxes (All, Global, India, US, UK, Singapore, Germany, Japan).
   - Event cards grid with Rabinjathon pinned at top, Event Detail Modal, and "Request to List" organizer modal (`rabinjathon@gmail.com`).

### E. NEX AI Intelligence Studio (`/nex`, `src/app/nex/page.tsx`)
1. **Tab 1 — Live Pitch Studio**:
   - Target hackathon & round selector.
   - Webcam & mic via `navigator.mediaDevices.getUserMedia`.
   - Eye-level HUD teleprompter cycling 5 structured jury defense questions with tips.
   - Session timer, simulated eye-contact score & periodic coaching alerts.
   - Local-only `.webm` video recording & download (0 bytes uploaded).
2. **Tab 2 — Event Benchmark**:
   - Project pitch form compared against event winner archetypes (`EVENT_BENCHMARKS`: Rabinjathon, SIH, Imagine Cup, ETHIndia).
   - Generates simulated alignment score, per-criterion breakdown, strengths, vulnerabilities, and recommendations.
3. **Tab 3 — Mentors & Judges**:
   - 5 mentor/judge profiles (`MENTORS_AND_JUDGES`) with credentials, past events, ratings, and availability status.
4. **Tab 4 — Red-Team Audit**:
   - Interactive prompt/chat evaluation powered by `evaluateWithNex` (`src/lib/nex-engine.ts`) supporting `technical`, `impact`, `redteam`, and `general` personas.

### F. Open Innovation Café (`/discuss`, `src/app/discuss/page.tsx`)
1. **Public & Private Discussion Rooms**: Pre-seeded rooms + user-created rooms (`rabinja_open_discussions`).
2. **15-Builder Consensus Rule**: Progress bar tracking participants toward 15+ threshold.
3. **Private Room Passkey System**: Create passkey-protected rooms, unlock modal (`rabinja_unlocked_private_rooms`), and "Have a Passkey?" join box.
4. **Shareable Links**: Direct `?code=ROOMCODE` deep links + WhatsApp share modal.
5. **Live Room Chat Modal**: View thread messages and post replies (works for both signed-in users and `"Guest Builder"` fallback).

### G. Judges Council (`/judges` & `/judges/[id]`)
- `/judges`: Displays 4 official jury members (`Dr. Arvind Ramanathan`, `Priya Sundaram`, `Vikram Malhotra`, `Dr. Radhika Nair`) and Anti-Bias Protocol banner.
- `/judges/[id]`: Static-generated detail page backed by `src/lib/mock-data.ts`.

### H. Collections (`/collections`, `src/app/collections/page.tsx`)
- Displays projects bookmarked by the user (`rabinja_saved_projects` in `localStorage`).

### I. Profile Hub (`/profile`, `src/app/profile/page.tsx`)
*Currently blocked behind "Create Your Profile" screen if `!user` (except `settings` tab).*
1. **Overview**: Node identity, Friends/Saved/Projects stats, Government & Public Support Showcase trigger (`GovtShowcaseModal`).
2. **Startup Team**: Create & edit startup venture (emblem, name, tagline, industry, stage, members list in `rabinja_startup_team`).
3. **Network**: Send friend requests, accept/decline pending requests, invite friends to Startup Team (`rabinja_friends_network`).
4. **Projects (`SubmissionsTab` + `SubmitProjectModal`)**: 4-stat funnel (Total, Approved, Pending, Rejected), filter chips, Submit Innovation modal (writes to `rabinja_user_submissions` and attempts `POST /api/projects`).
5. **Health (`ProfileHealthTab`)**: Account standing card (0 strikes) + 9-item FAQ accordion.
6. **Settings**: Financial payout setup (Razorpay link, PayPal.me, UPI VPA saved in `rabinja_payout_settings`), account info, Sign Out.

### J. Authentication (`/auth/login`, `/auth/signup`, `/auth/verify`)
- Simulated mobile-first OTP & 1-click verification link flow with incoming SMS popup toast.
- Stores user session in `localStorage` (`rabinja_auth_user`) and optionally upserts to Supabase `profiles`.

### K. Legal Pages (`/privacy`, `/terms`)
- Privacy Policy: Zero code extraction, local-only camera recording sovereignty.
- Terms of Service: IP ownership without mandatory source code disclosure; ₹100 anti-frivolous copyright examination policy.

---

## 4. Isolated Admin CMS (`projex-studio/src/app/page.tsx`)

Separate Next.js app (port 3001) gated by hardcoded passkey (`rabinja2026` or `admin`) with 4 in-memory tabs:
1. **Official Projects**: Table of projects with score, votes/views, feature/unfeature toggle.
2. **Publish New Project**: Form to add official showcase entries.
3. **Judge Scoring Desk**: 4-dimension rubric sliders (`/25` each = `/100`) and feedback notes.
4. **Community Moderation**: Approve, flag, or remove public comments.

---

## 5. Backend, Data & Persistence (`src/lib/api-client.ts`, `supabase/schema.sql`)

- **Supabase Tables**: `profiles`, `projects`, `votes`, `ratings`, `discussions`, `comments` with Row Level Security (RLS).
- **Resilient `localStorage` Keys**:
  - `rabinja_auth_user`
  - `rabinja_votes`, `rabinja_ratings`, `rabinja_discussions`, `rabinja_comments`
  - `rabinja_saved_projects`, `rabinja_user_submissions`
  - `rabinja_open_discussions`, `rabinja_unlocked_private_rooms`
  - `rabinja_startup_team`, `rabinja_friends_network`, `rabinja_payout_settings`
  - `rabinja_project_donations`, `rabinja_govt_showcase_requests`
  - `rabinja_disable_intro`, `rabinja_hide_companion`, `rabinja_pwa_dismissed`

---

## 6. Unwired / Legacy Components & Technical Gaps Found

1. **Unmounted Legacy Components** (from earlier editorial/workspace iteration, not imported by active routes):
   - `src/components/nex/*`: `NexWorkspaceSetup`, `NexFileUpload`, `NexFindingsPanel`, `NexQuestionCard`, `NexVivaInterface`
   - `src/components/event/*`: `EventHero`, `EventJudges`, `EventJudgingCriteria`, `EventResults`
   - `src/components/project/*`: `ProjectHero`, `ProjectOverview`, `ProjectTechStack`, `ProjectVideo`, `ProjectEvidence`, `ProjectEvaluations`, `ProjectDiscussion`, `ProjectCard`, `ProjectGrid`
   - `src/components/judge/JudgeCard.tsx`, `src/components/search/*` (`FilterPanel`, `SearchBar`), `src/lib/mock-data.ts`
2. **Broken / Mismatched Links & Endpoints**:
   - `/docs` linked in `Header.tsx` and `MoreMenuModal.tsx` does not exist.
   - `/profile?tab=activity` linked by notification bell in `Header.tsx` does not match profile tabs (`overview | startup_team | network | submissions | health | settings`).
   - `SubmitProjectModal.tsx` posts to `/api/projects`, which does not exist under static `output: "export"` (falls back to `localStorage`).
   - `rab-005` (`Investra`) exists in `supabase/schema.sql` but is missing from `RABINJA_PROJECTS` in `src/lib/sample-data.ts`.
3. **Current Account / Auth Gates Blocking Open Frontend Testing**:
   - `MobileProjectCard.tsx`: Clicking Vote when logged out redirects to `/auth/signup`.
   - `ProjectDetailClient.tsx`: Voting, Rating, Creating Discussions, Posting Comments, and Govt Showcase Request all block and prompt Sign Up / Sign In when `getStoredUser()` is `null`.
   - `ProfilePage` (`/profile`): Blocks Overview, Startup Team, Network, Projects, and Health behind a "Create Your Profile" gate when `user` is `null`.
   - `ExplorePage`, `Header`, and `MoreMenuModal`: Display Sign In / Create Profile prompts instead of an active Guest Builder session.

---

## 7. Phase 1 Additions (Preserving All Existing Features)

- **Fake Google Auth (Accounts 1, 2, 3)**:
  - `src/lib/fake-google-auth.ts`: Defines `FAKE_GOOGLE_ACCOUNTS` (`Account 1` Aarav Sharma -> 1st Place Winner cert `RAB-P1-WIN-001`, `Account 2` Priya Nair -> 2nd Place Runner-Up cert `RAB-P1-RUN-002`, `Account 3` Rohan Verma -> Official Participant cert `RAB-P1-PART-003`) + `getCertificateForUser()`.
  - `src/components/auth/FakeGoogleAccountPicker.tsx` & `src/components/auth/FakeGoogleAuthModal.tsx`: 1-click Google account switcher modal + optional custom Google demo login (no phone OTP required).
  - `/auth/login`, `/auth/signup`, `/profile`, `Header.tsx`, `MoreMenuModal.tsx`, `MobileProjectCard.tsx`, `ProjectDetailClient.tsx`, and `ProjectDiscussion.tsx` updated so browsing is open while Vote, Rating, Comment, Discussion posting, and Certificate download use Fake Google Auth.
- **Rabinjathon: Prime Edition 1.0 Showcase, Rounds & Winners**:
  - `src/lib/sample-data.ts`: Added `RABINJATHON_PROJECTS` (`aethergrid-mesh` 1st Place Winner, `medipulse-edge` 2nd Place Runner-Up, `verichain-civic` 3rd Place Special Mention, `solarsense-microgrid` Official Grand Finalist) with `round_submissions` (Round 1, Round 2, Round 3) and `ALL_SHOWCASE_PROJECTS`.
  - `/explore` & `/explore/[slug]`: Added `🏆 Rabinjathon: Prime 1.0` tab, Winners Podium banner, and `Round Submissions` tab.
- **Rabinjathon Certificate Download Portal (`/certificates`)**:
  - `src/app/certificates/page.tsx` & `src/components/certificates/CertificatePreview.tsx`: Account-gated certificate preview and HTML5 Canvas PNG download + Print/PDF, with quick Account 1 / 2 / 3 switching.
- **Pre-Created General Talks Lobby (`/discuss`)**:
  - Added pinned `GEN-001` (`General Talks — RABINJATHON: Prime Edition 1.0`) room at the top of `/discuss`; public read access with account required to post messages or create rooms.
