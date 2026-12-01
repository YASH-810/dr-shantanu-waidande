"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Stethoscope, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { signInWithGoogle, firebaseConfigured } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    const res = await signInWithGoogle();
    setLoading(false);
    if (res?.success) {
      router.push('/dashboard/patients');
    } else if (res?.error) {
      setError(res.error);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center px-4 py-8">

      <div className="w-full max-w-md bg-surface border border-border rounded-xl p-6 sm:p-8">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary text-white mb-4">
            <Stethoscope className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-foreground font-serif m-0">
            PhysioClinic Portal
          </h1>
          <p className="text-muted text-sm mt-1.5 m-0">
            Authorized doctor sign-in
          </p>
        </div>

        {!firebaseConfigured && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs text-center">
            Firebase keys not found in <code className="font-mono">.env</code>. Add your project config to enable Google sign-in.
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs text-center">
            {error}
          </div>
        )}

        {/* Google OAuth Button */}
        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-11 px-4 bg-surface hover:bg-raised text-foreground font-medium rounded-lg flex items-center justify-center gap-3 transition-colors duration-150 border border-border text-sm disabled:opacity-50"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.1-6.68-4.93H1.26v3.15C3.24 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.32 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.98 0 12s.46 3.83 1.26 5.42l4.06-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.24 2.7 1.26 6.58l4.06 3.15c.94-2.83 3.57-4.98 6.68-4.98z"
            />
          </svg>
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        {/* Link to public /demo */}
        <div className="mt-6 pt-5 border-t border-border text-center">
          <Link
            href="/demo/patients"
            className="w-full h-10 px-4 bg-raised hover:bg-border border border-border rounded-lg text-xs font-medium text-secondary inline-flex items-center justify-center gap-2 no-underline transition-colors duration-150"
          >
            Preview live demo
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </Link>
        </div>

      </div>

      <p className="text-muted text-xs mt-6 text-center m-0">
        PhysioClinic PWA &copy; {new Date().getFullYear()} — Doctor Portal
      </p>
    </div>
  );
}
