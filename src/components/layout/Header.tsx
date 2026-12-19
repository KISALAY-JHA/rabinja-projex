'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Compass, Trophy, Bookmark, Sparkles, User, LogIn } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

const NAV_LINKS = [
  { label: 'Explore',     href: '/explore',     icon: Compass },
  { label: 'Events',      href: '/events',      icon: Trophy },
  { label: 'Collections', href: '/collections', icon: Bookmark },
  { label: 'NEX AI',      href: '/nex',         icon: Sparkles, highlight: true },
];

export function Header() {
  const pathname = usePathname();
  const { session, loading } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 left-0 right-0 w-full max-w-full z-40 transition-all duration-200 overflow-x-hidden ${
        scrolled
          ? 'bg-black/95 border-b border-cyan-500/40 backdrop-blur-xl shadow-[0_4px_25px_rgba(0,212,255,0.15)]'
          : 'bg-black/90 border-b border-cyan-500/20 backdrop-blur-md'
      }`}
    >
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent pointer-events-none" />

      <div className="w-full max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16 w-full gap-3">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0" id="header-logo">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-cyan-400/60 shadow-[0_0_12px_rgba(0,212,255,0.35)] group-hover:scale-105 transition-transform bg-black shrink-0">
              <img src="/logo.png" alt="RABINJA Projex" className="w-full h-full object-cover" />
            </div>
            <div className="flex items-baseline">
              <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-white uppercase">
                RABINJA
              </span>
              <span className="ml-1 text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                PROJEX
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5" role="navigation" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all duration-150 ${
                    item.highlight
                      ? active
                        ? 'text-black bg-cyan-400 shadow-[0_0_16px_rgba(0,212,255,0.4)]'
                        : 'text-cyan-300 bg-cyan-950/40 border border-cyan-500/40 hover:border-cyan-400'
                      : active
                      ? 'text-white bg-zinc-900 border border-zinc-700'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
                  }`}
                >
                  <item.icon size={14} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Auth Action */}
          <div className="flex items-center gap-2 shrink-0">
            {loading ? (
              <div className="w-20 h-8 rounded-full bg-zinc-900 animate-pulse" />
            ) : session ? (
              <Link
                href={session.profile?.onboarding_completed ? '/profile' : '/onboarding'}
                className="inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-zinc-900/90 border border-cyan-500/35 hover:border-cyan-400 transition-colors"
              >
                {session.avatarUrl ? (
                  <img
                    src={session.avatarUrl}
                    alt={session.profile?.display_name || 'Account'}
                    className="w-7 h-7 rounded-full object-cover border border-cyan-400/50"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-300">
                    <User size={14} />
                  </div>
                )}
                <span className="text-xs font-mono font-bold text-white max-w-[110px] truncate hidden sm:inline">
                  {session.profile?.username ? `@${session.profile.username}` : 'Finish Setup'}
                </span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors"
                >
                  <LogIn size={14} />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-400 text-black text-xs font-mono font-bold hover:bg-cyan-300 transition-colors shadow-[0_0_16px_rgba(0,212,255,0.3)]"
                >
                  <span>Join Free</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
