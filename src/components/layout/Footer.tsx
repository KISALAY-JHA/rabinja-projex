import Link from 'next/link';
import { Globe, Mail, ExternalLink } from 'lucide-react';

const FOOTER_LINKS = {
  Platform: [
    { label: 'Explore Teams & Winners', href: '/explore' },
    { label: 'Live Competitions', href: '/events' },
    { label: 'Collections', href: '/collections' },
    { label: 'NEX AI (Coming Soon)', href: '/nex' },
  ],
  Account: [
    { label: 'Create Account', href: '/auth/signup' },
    { label: 'Sign In', href: '/auth/login' },
    { label: 'My Profile', href: '/profile' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Official Website', href: 'https://rabinjasquad.in' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] mt-auto bg-black" role="contentinfo">
      <div className="container-page py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-10">
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-3 w-fit">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-cyan-400/50 bg-black shrink-0">
                <img
                  src="/logo-sm.webp"
                  alt="RABINJA Projex"
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-tight text-white">RABINJA SQUAD</div>
                <div className="gradient-brand font-display font-bold text-sm leading-tight">Projex</div>
              </div>
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
              Unique builder &amp; team pages, live global competition listings, and early Rabinjathon updates.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://rabinjasquad.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="rabinjasquad.in"
                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
              >
                <Globe size={16} />
              </a>
              <a
                href="mailto:rabinjathon@gmail.com"
                aria-label="Email Support"
                className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section} className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-widest">
                {section}
              </h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith('http') ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1"
                      >
                        {link.label} <ExternalLink size={11} />
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-zinc-400 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="neon-line" />

      <div className="container-page py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
          <span>© 2026 RABINJA SQUAD. All rights reserved.</span>

          <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-zinc-300 bg-zinc-950/80 px-4 py-1.5 rounded-full border border-zinc-800 shadow-[0_0_16px_rgba(244,63,94,0.12)]">
            <span>RABINJA SQUAD</span>
            <span className="text-rose-500 animate-pulse text-sm">❤️</span>
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-white bg-clip-text text-transparent">
              INNOVATORS
            </span>
          </div>

          <a
            href="https://rabinjasquad.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
          >
            rabinjasquad.in <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </footer>
  );
}
