"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  isFirebaseConfigured
} from '@/lib/firebase';
import { CheckCircle2, LogOut, MessageSquareHeart, Send, ArrowLeft } from 'lucide-react';

export default function FeedbackPage() {
  const [clientUser, setClientUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);

  const [name, setName] = useState('');
  const [testimonial, setTestimonial] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setClientUser(currentUser);
        setName(prev => prev || currentUser.displayName || '');
      } else {
        setClientUser(null);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  const handleGoogleLogin = async () => {
    if (!isFirebaseConfigured) {
      setError('Firebase is not configured yet.');
      return;
    }
    setSigningIn(true);
    setError('');
    try {
      const res = await signInWithPopup(auth, googleProvider);
      setClientUser(res.user);
      setName(prev => prev || res.user.displayName || '');
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError(err?.message || 'Google sign-in failed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setClientUser(null);
    setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientUser) return;
    if (!name.trim() || !testimonial.trim()) {
      setError('Please enter both your name and testimonial.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await addDoc(collection(db, 'feedbacks'), {
        name: name.trim(),
        testimonial: testimonial.trim(),
        email: clientUser.email || '',
        uid: clientUser.uid,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setTestimonial('');
    } catch (err) {
      console.error('Feedback submit error:', err);
      setError('Could not save your feedback. Please check Firestore rules and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-surface border border-border rounded-xl p-6 sm:p-8 space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-1">
            <MessageSquareHeart className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-normal tracking-[-0.02em] text-foreground m-0">
            Share your experience
          </h1>
          <p className="text-secondary text-sm m-0">
            Physiotherapy with Dr. Shantanu Waidande (PT)
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs text-center">
            {error}
          </div>
        )}

        {authLoading ? (
          <div className="py-8 text-center text-xs text-muted">Checking sign-in status...</div>
        ) : !clientUser ? (
          <div className="space-y-4">
            <p className="text-xs text-secondary text-center leading-relaxed m-0">
              Sign in with your Google account to submit a verified patient testimonial.
            </p>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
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
              {signingIn ? 'Signing in...' : 'Continue with Google'}
            </button>
          </div>
        ) : submitted ? (
          <div className="py-4 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-medium text-foreground m-0">Thank you for your feedback</h2>
              <p className="text-xs text-secondary m-0">
                Your testimonial has been saved. We appreciate you sharing your recovery story.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="flex-1 h-9 px-4 bg-raised hover:bg-border border border-border text-foreground text-xs font-medium rounded-lg transition-colors duration-150"
              >
                Submit another
              </button>
              <Link
                href="/"
                className="flex-1 h-9 px-4 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg inline-flex items-center justify-center no-underline transition-colors duration-150"
              >
                Back to home
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between gap-2 px-3 py-2 bg-background border border-border rounded-lg text-xs">
              <div className="min-w-0">
                <span className="text-muted block">Signed in as</span>
                <span className="font-medium text-foreground truncate block">{clientUser.email}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="p-1.5 text-muted hover:text-foreground rounded-md hover:bg-raised transition-colors duration-150 shrink-0"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary mb-1">Name *</label>
              <input
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 bg-background border border-border rounded-lg text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors duration-150"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary mb-1">Testimonial *</label>
              <textarea
                rows="4"
                placeholder="Share how your physiotherapy sessions went..."
                value={testimonial}
                onChange={(e) => setTestimonial(e.target.value)}
                className="w-full p-3 bg-background border border-border rounded-lg text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors duration-150"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150 disabled:opacity-50"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} />
              {submitting ? 'Submitting...' : 'Submit testimonial'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-border text-center">
          <Link
            href="/"
            className="text-xs text-muted hover:text-foreground inline-flex items-center gap-1.5 no-underline transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Back to home
          </Link>
        </div>

      </div>
    </div>
  );
}
