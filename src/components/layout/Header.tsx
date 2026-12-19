'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Search, Bell, Share2, LayoutGrid, MoreVertical,
  Compass, Trophy, Bookmark, Sparkles, User, LogOut
} from 'lucide-react';
import { BrowseModal } from './BrowseModal';
import { MoreMenuModal } from './MoreMenuModal';
import { ShareProjexModal } from '@/components/share/ShareProjexModal';
import { useAuth } from '@/components/providers/AuthProvider';

const NAV_LINKS = [
  { label: 'Explore',     href: '/explore',     icon: Compass },
  { label: 'Events',      href: '/events',      icon: Trophy },
  { label: 'Collections', href: '/collections', icon: Bookmark },
  { label: 'NEX AI',      href: '/nex',         icon: Sparkles, highlight: true },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading, signOut } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setBrowseOpen(false);
    setMoreMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await signOut();
    router.replace('/');
  };

  return (
    <>
      <header
        className={`sticky top-0 left-0 right-0 w-full max-w-full z-40 transition-all duration-200 overflow-x-hidden ${
          scrolled
            ? 'bg-black/95 border-b border-cyan-500/40 backdrop-blur-xl shadow-[0_4px_25px_rgba(0,212,255,0.15)]'
            : 'bg-black/90 border-b border-cyan-500/20 backdrop-blur-md'
        }`}
      >
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent pointer-events-none" />

        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 w-full gap-2">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-2 group shrink-0" id="header-logo">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl overflow-hidden border border-cyan-400/60 shadow-[0_0_12px_rgba(0,212,255,0.35)] group-hover:scale-105 transition-transform bg-black shrink-0">
                <img
                  src="/logo-sm.webp"
                  alt="RABINJA Projex"
                  width={32}
                  height={32}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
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
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all duration-150 ${
                      item.highlight
                        ? 'text-cyan-300 bg-cyan-950/40 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,212,255,0.2)] hover:border-cyan-400'
                        : active
                        ? 'text-white bg-zinc-900 border border-zinc-700'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'
                    }`}
                  >
                    {item.highlight ? (
                      <div className="w-4 h-4 rounded-full overflow-hidden border border-cyan-400 shrink-0 bg-black">
                        <video
                          src="/nex-ai.mp4"
                          poster="/images/anime/nex-coming-soon.jpg"
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                    ) : (
                      <item.icon size={14} />
                    )}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons (restored!) */}
            <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
              <Link
                href="/explore?focus=search"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors active:scale-95"
                title="Search teams"
                aria-label="Search"
              >
                <Search size={17} />
              </Link>

              <Link
                href="/events"
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors active:scale-95"
                title="Early updates & live events"
                aria-label="Notifications"
              >
                <Bell size={17} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-black" />
              </Link>

              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-cyan-400 hover:bg-zinc-900 transition-colors active:scale-95 cursor-pointer"
                title="Share Projex Card"
                aria-label="Share Projex Card"
                id="header-share-btn"
              >
                <Share2 size={16} />
              </button>

              <button
                type="button"
                onClick={() => setBrowseOpen(true)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-cyan-300 hover:bg-zinc-900 transition-colors active:scale-95 cursor-pointer"
                title="Browse"
                aria-label="Browse"
                id="header-browse-grid-btn"
              >
                <LayoutGrid size={17} />
              </button>

              <button
                type="button"
                onClick={() => setMoreMenuOpen(true)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors active:scale-95 cursor-pointer"
                title="Account and options"
                aria-label="Account options"
                id="header-more-menu-btn"
              >
                <MoreVertical size={17} />
              </button>

              {/* Desktop Auth Pill */}
              {!loading && session ? (
                <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-zinc-800 ml-1">
                  <Link
                    href={session.profile?.onboarding_completed ? '/profile' : '/onboarding'}
                    className="inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full bg-zinc-900 border border-cyan-500/40 hover:border-cyan-400 transition-colors"
                  >
                    {session.avatarUrl ? (
                      <img
                        src={session.avatarUrl}
                        alt={session.profile?.display_name || 'User'}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-300">
                        <User size={12} />
                      </div>
                    )}
                    <span className="text-xs font-mono font-bold text-white max-w-[100px] truncate">
                      {session.profile?.username ? `@${session.profile.username}` : 'Setup'}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : !loading ? (
                <div className="hidden lg:flex items-center pl-2 border-l border-zinc-800 ml-1">
                  <Link
                    href="/auth/signup"
                    className="text-xs font-mono px-3.5 py-1.5 rounded-full bg-cyan-400 text-black font-bold hover:bg-cyan-300 transition-colors shadow-[0_0_14px_rgba(0,212,255,0.3)]"
                  >
                    Join Free
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <BrowseModal isOpen={browseOpen} onClose={() => setBrowseOpen(false)} />
      <MoreMenuModal
        isOpen={moreMenuOpen}
        onClose={() => setMoreMenuOpen(false)}
        session={session}
        onLogout={handleLogout}
      />
      <ShareProjexModal isOpen={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}
