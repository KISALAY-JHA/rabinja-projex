import Link from 'next/link';
import { Sparkles, ArrowLeft, Trophy } from 'lucide-react';

export default function NexComingSoonPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-black flex flex-col items-center justify-center px-4 py-12 pb-28 text-center relative overflow-hidden">
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative z-10 max-w-md w-full space-y-6">
        <div className="relative w-52 h-52 sm:w-64 sm:h-64 mx-auto rounded-full p-1 bg-gradient-to-b from-cyan-400/70 via-blue-600/40 to-transparent shadow-[0_0_60px_rgba(0,212,255,0.32)]">
          <div className="w-full h-full rounded-full overflow-hidden bg-black border border-cyan-400/40">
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
        </div>

        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-400/40 text-[11px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
            <Sparkles size={12} /> NEX AI
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Coming <span className="text-cyan-400">Soon</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm font-semibold text-white hover:border-cyan-400 transition-colors"
          >
            <ArrowLeft size={15} /> Explore Teams
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 transition-colors"
          >
            <Trophy size={15} /> Live Events
          </Link>
        </div>
      </div>
    </div>
  );
}
