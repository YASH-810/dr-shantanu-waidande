"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  isFirebaseConfigured
} from '@/lib/firebase';
import { subscribeClinicFirestore } from '@/lib/db';

const ALLOWED_EMAILS = [
  'shantanuswaidande12@gmail.com',
  'londheyash07@gmail.com',
];

const isAllowedEmail = (email) =>
  ALLOWED_EMAILS.includes((email || '').trim().toLowerCase());

const AuthContext = createContext({
  user: null,
  loading: true,
  firebaseConfigured: false,
  signInWithGoogle: async () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const unsubFirestoreRef = useRef(null);

  const stopFirestoreSync = () => {
    if (unsubFirestoreRef.current) {
      unsubFirestoreRef.current();
      unsubFirestoreRef.current = null;
    }
  };

  useEffect(() => {
    localStorage.removeItem('physio_demo_user');

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      stopFirestoreSync();

      if (currentUser) {
        if (!isAllowedEmail(currentUser.email)) {
          // Keep Firebase session intact for client routes like /feedback,
          // while denying Doctor Portal (/dashboard) access.
          setUser(null);
          setLoading(false);
          return;
        }
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Doctor',
          photoURL: currentUser.photoURL || null,
        });
        unsubFirestoreRef.current = subscribeClinicFirestore(currentUser.uid);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
      stopFirestoreSync();
    };
  }, []);

  const formatAuthError = (error) => {
    const code = error?.code || '';
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Google sign-in is not enabled in Firebase Console → Authentication → Sign-in method.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.';
      case 'auth/popup-closed-by-user':
        return 'Sign-in popup was closed before completing.';
      default:
        return error?.message || 'Google sign-in failed.';
    }
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      return { success: false, error: 'Firebase is not configured yet. Add your keys in .env or .env.local.' };
    }
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (!isAllowedEmail(res.user.email)) {
        await signOut(auth);
        return { success: false, error: 'Access denied. Only authorized emails can sign in.' };
      }
      setUser({
        uid: res.user.uid,
        email: res.user.email,
        displayName: res.user.displayName,
        photoURL: res.user.photoURL,
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: formatAuthError(error) };
    }
  };

  const logout = async () => {
    stopFirestoreSync();
    try {
      await signOut(auth);
    } catch (e) {
      // Ignore
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      firebaseConfigured: isFirebaseConfigured,
      signInWithGoogle,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
