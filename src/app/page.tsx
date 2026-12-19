import Link from 'next/link';
import {
  Users, Trophy, Bookmark, Bell, ArrowRight,
  Compass, Calendar, MapPin, ExternalLink, Sparkles
} from 'lucide-react';
import { EarlyUpdatesStrip } from '@/components/home/EarlyUpdatesStrip';

const CORE_FEATURES = [
  {
    icon: Users,
    title: 'Unique Team Pages',
    desc: 'Every builder creates a unique profile and team page with a custom logo — even solo.',
  },
  {
    icon: Trophy,
    title: 'Live Global Directory',
    desc: 'Updated in real time with verified competitions worldwide and direct official links.',
  },
  {
    icon: Bookmark,
    title: 'Saved Teams & Contacts',
    desc: 'Bookmark inspiring teams and keep hackathon player contacts for future builds.',
  },
  {
    icon: Bell,
    title: 'Early Rabinjathon Alerts',
    desc: 'Be first to receive Rabinjathon event announcements, round updates, and offers.',
  },
];

const ROUNDS = [
  { label: 'Round 1', date: '01 Jan – 08 Jan 2027' },
  { label: 'Round 2', date: '15 Jan – 22 Jan 2027' },
  { label: 'Final Pitch', date: '29 Jan – 05 Feb 2027' },
];

export default function HomePage() {
  return (
    <div className="bg-black w-full overflow-x-hidden pb-20 md:pb-0">
      {/* ── 1. ANIME HERO SECTION ── */}
      <section className="relative overflow-hidden border-b border-cyan-500/20 min-h-[520px] sm:min-h-[600px] flex items-center">
        <img
          src="/images/anime/hero-arena.jpg"
          alt="RABINJA Projex Orbital Arena"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50" />

        <div className="container-page relative z-10 py-14 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/75 border border-rose-500/45 text-[11px] font-mono font-bold text-rose-300 hover:border-rose-400 transition-colors backdrop-blur-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
              RABINJATHON: PRIME 1 // REG OPEN UNTIL 31 DEC 2026
            </Link>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
              Where Builders &amp; Teams{' '}
              <span className="block gradient-brand">Stand Out Worldwide</span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-zinc-200 leading-relaxed max-w-xl">
              Create your unique builder account, launch your team page with your custom logo, discover live global hackathons, and stay ahead with early Rabinjathon updates and offers.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 active:scale-[0.99] transition-all shadow-[0_0_25px_rgba(0,212,255,0.4)]"
              >
                <span>Create Free Account</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-black/80 border border-cyan-500/40 text-white font-semibold text-sm hover:border-cyan-400 transition-colors backdrop-blur-sm"
              >
                <Compass size={16} className="text-cyan-400" />
                <span>Explore Teams</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. LIVE RABINJATHON SPOTLIGHT ── */}
      <section className="container-page py-12 sm:py-16">
        <div className="rounded-3xl bg-[#050811] border border-cyan-500/30 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center shadow-[0_0_50px_rgba(0,212,255,0.08)]">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold">
                Registration Open
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-300 font-bold">
                ₹10,000 Prize Pool
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-300">
                <MapPin size={12} className="text-cyan-400" /> Global Online
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
              Rabinjathon: Prime 1
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed max-w-2xl">
              Build an original software or hardware prototype, explain how it works, and pitch live before judges in English or Hindi. Solo or teams of 1–4 builders.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {ROUNDS.map((r) => (
                <div key={r.label} className="p-3 rounded-xl bg-black border border-zinc-800">
                  <div className="text-[11px] font-mono text-cyan-400 font-bold flex items-center gap-1.5">
                    <Calendar size={12} /> {r.label}
                  </div>
                  <div className="text-xs font-semibold text-white mt-1">{r.date}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-xs sm:text-sm hover:bg-cyan-300"
              >
                Full Event Details &amp; Global Directory <ArrowRight size={15} />
              </Link>
              <a
                href="https://unstop.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs sm:text-sm text-white hover:border-cyan-400"
              >
                Register on Unstop <ExternalLink size={13} />
              </a>
            </div>
          </div>

          <div className="hidden lg:block rounded-2xl overflow-hidden border border-cyan-400/40 bg-black">
            <img
              src="/images/events/poster-rabinjathon.png"
              alt="Rabinjathon Prime 1 Poster"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </section>

      {/* ── 3. EARLY UPDATES & OFFERS STRIP ── */}
      <EarlyUpdatesStrip />

      {/* ── 4. CORE FEATURES (SIMPLIFIED & FOCUSED) ── */}
      <section className="container-page py-12 sm:py-16 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Focused, Fast &amp; Built for Real Builders
          </h2>
          <p className="text-sm text-zinc-400">
            Zero noise, zero fake data. Everything you need to compete and connect.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CORE_FEATURES.map((f) => (
            <div
              key={f.title}
              className="p-5 rounded-2xl bg-[#050811] border border-zinc-800 hover:border-cyan-500/40 transition-colors space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <f.icon size={19} />
              </div>
              <h3 className="font-display text-base font-bold text-white">{f.title}</h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 5. NEX AI TEASER ── */}
      <section className="container-page pb-16">
        <Link
          href="/nex"
          className="group rounded-3xl bg-gradient-to-r from-[#061226] via-[#050811] to-black border border-cyan-500/25 hover:border-cyan-400/60 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 transition-all"
        >
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-cyan-400/60 shrink-0 shadow-[0_0_25px_rgba(0,212,255,0.3)] bg-black">
              <video
                src="/nex-ai.mp4"
                poster="/images/anime/nex-coming-soon.jpg"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-cyan-400 uppercase font-bold">
                <Sparkles size={12} /> NEX AI
              </div>
              <h3 className="font-display text-2xl font-bold text-white mt-0.5">Coming Soon</h3>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-cyan-400 group-hover:translate-x-1 transition-transform">
            Preview Tab <ArrowRight size={15} />
          </span>
        </Link>
      </section>
    </div>
  );
}
