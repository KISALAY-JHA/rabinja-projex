'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, ArrowRight, CheckCircle2, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { signUpWithEmail, signInWithGoogle } from '@/lib/projex-db';
import { useAuth } from '@/components/providers/AuthProvider';

export default function SignupPage() {
  const router = useRouter();
  const { session, loading: authLoading, refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  useEffect(() => {
    if (!authLoading && session) {
      if (session.profile?.onboarding_completed) {
        router.replace('/profile');
      } else {
        router.replace('/onboarding');
      }
    }
  }, [session, authLoading, router]);

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || 'Could not start Google sign-in.');
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPw) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await signUpWithEmail(email, password);
      if (res.session) {
        await refresh();
        router.replace('/onboarding');
      } else {
        setVerificationSent(true);
      }
    } catch (err: any) {
      setError(err?.message || 'Could not create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-black flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden border border-cyan-500/20 bg-[#050811] shadow-[0_0_60px_rgba(0,212,255,0.08)]">
        {/* Left Anime Visual Panel (Desktop) */}
        <div className="hidden lg:relative lg:flex lg:flex-col lg:justify-end p-8 bg-black overflow-hidden border-r border-cyan-500/15">
          <img
            src="/images/anime/auth-portal.jpg"
            alt="RABINJA Cyber Operator"
            className="absolute inset-0 w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
          <div className="relative z-10 space-y-3">
            <h2 className="font-display text-2xl font-bold text-white leading-tight">
              Launch Your Unique Team Page
            </h2>
            <ul className="space-y-2 text-sm text-zinc-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-cyan-400 shrink-0" />
                Free Google or Email sign-up — no phone number needed
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-cyan-400 shrink-0" />
                Pick your unique username &amp; team handle (even solo)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-cyan-400 shrink-0" />
                Upload your team logo or join an existing team via search
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-cyan-400 shrink-0" />
                Early Rabinjathon updates &amp; exclusive offers
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6 w-fit">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-cyan-400/50 bg-black shrink-0">
              <img src="/logo-sm.webp" alt="RABINJA Projex" width={36} height={36} loading="eager" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="font-display font-extrabold text-base text-white">RABINJA</span>
              <span className="ml-1.5 font-mono font-bold text-xs text-cyan-400 tracking-wider">PROJEX</span>
            </div>
          </Link>

          {verificationSent ? (
            <div className="space-y-4 py-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/40 flex items-center justify-center mx-auto text-cyan-400">
                <Mail size={26} />
              </div>
              <h1 className="font-display text-2xl font-bold text-white">Check your email</h1>
              <p className="text-sm text-zinc-400 max-w-sm mx-auto leading-relaxed">
                We sent a confirmation link to <strong className="text-white">{email}</strong>. Click it to verify your account and set up your username and team!
              </p>
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sm text-white hover:border-cyan-400 transition-colors"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-1.5">
                Create your account
              </h1>
              <p className="text-sm text-zinc-400 mb-6">
                Step 1 of 2 — Next, you’ll choose your username &amp; team logo.
              </p>

              {error && (
                <div className="mb-4 flex items-start gap-2.5 p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
                  <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogle}
                disabled={googleLoading || loading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white text-zinc-900 font-semibold text-sm hover:bg-zinc-100 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 size={18} className="animate-spin text-zinc-700" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                )}
                <span>Sign up with Google</span>
              </button>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-zinc-800" />
                <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">or email</span>
                <div className="h-px flex-1 bg-zinc-800" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="signup-email" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="signup-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-password" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                    Password (min. 8 characters)
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="signup-password"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      aria-label={showPw ? 'Hide password' : 'Show password'}
                    >
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="signup-confirm" className="block text-xs font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                      id="signup-confirm"
                      type={showPw ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder="Repeat your password"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black border border-zinc-800 focus:border-cyan-400 focus:outline-none text-sm text-white placeholder:text-zinc-600 transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-cyan-400 text-black font-bold text-sm hover:bg-cyan-300 active:scale-[0.99] transition-all shadow-[0_0_24px_rgba(0,212,255,0.3)] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  <span>Continue to Profile &amp; Team Setup</span>
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>

              <p className="mt-4 text-[11px] text-zinc-500 text-center">
                By creating an account you agree to our{' '}
                <Link href="/terms" className="text-zinc-300 hover:text-cyan-400 underline">Terms</Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-zinc-300 hover:text-cyan-400 underline">Privacy Policy</Link>.
              </p>

              <p className="mt-5 text-center text-sm text-zinc-400">
                Already have an account?{' '}
                <Link href="/auth/login" className="text-cyan-400 hover:text-cyan-300 font-semibold">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
