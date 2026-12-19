'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { fetchSessionState } from '@/lib/projex-db';

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const finish = async () => {
      const supabase = createClient();
      if (!supabase) {
        router.replace('/auth/login');
        return;
      }

      // Exchange PKCE code if present (Supabase handles URL hash/code automatically on browser client)
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      if (code) {
        try {
          await supabase.auth.exchangeCodeForSession(code);
        } catch {
          // continue and check session
        }
      }

      const state = await fetchSessionState();
      if (!active) return;

      if (!state) {
        router.replace('/auth/login');
      } else if (state.profile?.onboarding_completed) {
        router.replace('/profile');
      } else {
        router.replace('/onboarding');
      }
    };

    finish();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center bg-black px-4 text-center">
      <Loader2 size={32} className="animate-spin text-cyan-400 mb-4" />
      <p className="font-mono text-sm text-zinc-300">Verifying your account…</p>
    </div>
  );
}
