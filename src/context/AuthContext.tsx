/**
 * Authentication Context for THE OXBLOOD EDIT
 * Powered by Firebase Authentication with Custom Claims and Role-Based Access Control.
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  getIdTokenResult,
  User,
  IdTokenResult,
} from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  claims: Record<string, unknown> | null;
  isAdmin: boolean;
  isEmailVerified: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  refreshClaims: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Primary authorized root admin emails
export const AUTHORIZED_ADMIN_EMAILS = [
  'vannyirung5@gmail.com',
  'theoxbloodedit@gmail.com',
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [claims, setClaims] = useState<Record<string, unknown> | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isEmailVerified, setIsEmailVerified] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Evaluate user identity, custom claims, and Firestore records
  const evaluateUserPrivileges = useCallback(async (firebaseUser: User, forceTokenRefresh = false) => {
    try {
      // 1. Extract and inspect Firebase Auth ID Token Custom Claims
      const tokenResult: IdTokenResult = await getIdTokenResult(firebaseUser, forceTokenRefresh);
      const userClaims = (tokenResult.claims || {}) as Record<string, unknown>;
      setClaims(userClaims);
      setIsEmailVerified(!!firebaseUser.emailVerified);

      const hasCustomAdminClaim =
        userClaims.admin === true ||
        userClaims.role === 'admin' ||
        userClaims.role === 'administrator';

      // 2. Check root email authorization
      const isRootEmail = firebaseUser.email
        ? AUTHORIZED_ADMIN_EMAILS.includes(firebaseUser.email.toLowerCase())
        : false;

      // 3. Inspect Firestore /users/{uid} document
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      let isFirestoreAdmin = false;
      let existingProfileData: Partial<UserProfile> = {};

      try {
        const userSnap = await getDoc(userDocRef);
        if (userSnap.exists()) {
          existingProfileData = userSnap.data() as Partial<UserProfile>;
          isFirestoreAdmin = existingProfileData.role === 'admin';
        }
      } catch (docErr) {
        console.warn('Firestore user doc read notification:', docErr);
      }

      // Establish conclusive admin role
      const isConclusiveAdmin = hasCustomAdminClaim || isRootEmail || isFirestoreAdmin;
      const role: 'admin' | 'reader' = isConclusiveAdmin ? 'admin' : 'reader';

      const userProfile: UserProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || existingProfileData.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Member'),
        photoURL: firebaseUser.photoURL || existingProfileData.photoURL || null,
        role,
        updatedAt: new Date().toISOString(),
      };

      // Safely sync profile to Firestore without violating escalation constraints
      try {
        await setDoc(userDocRef, userProfile, { merge: true });
      } catch (writeErr) {
        console.warn('Profile sync notification:', writeErr);
      }

      setProfile(userProfile);
      setIsAdmin(isConclusiveAdmin);
    } catch (err) {
      console.warn('Error evaluating user privileges:', err);
      const isRootEmail = firebaseUser.email
        ? AUTHORIZED_ADMIN_EMAILS.includes(firebaseUser.email.toLowerCase())
        : false;
      setIsAdmin(isRootEmail);
      setIsEmailVerified(!!firebaseUser.emailVerified);
      setProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        role: isRootEmail ? 'admin' : 'reader',
      });
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await evaluateUserPrivileges(firebaseUser, false);
      } else {
        setProfile(null);
        setClaims(null);
        setIsAdmin(false);
        setIsEmailVerified(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [evaluateUserPrivileges]);

  const signInWithGoogle = async () => {
    try {
      setError(null);
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        await evaluateUserPrivileges(result.user, true);
      }
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      console.error('Google Sign-in error:', err);
      if (e.code === 'auth/popup-closed-by-user') {
        setError('Sign-in process was cancelled.');
      } else {
        setError(e.message || 'Unable to authenticate with Google.');
      }
      throw err;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      setError(null);
      const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
      if (result.user) {
        await evaluateUserPrivileges(result.user, true);
      }
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      console.error('Email sign-in error:', err);
      if (e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' || e.code === 'auth/user-not-found') {
        setError('Invalid administrative credentials. Please verify your email and password.');
      } else if (e.code === 'auth/too-many-requests') {
        setError('Access temporarily suspended due to multiple failed attempts. Please wait or reset password.');
      } else {
        setError(e.message || 'Authentication failed. Please verify credentials.');
      }
      throw err;
    }
  };

  const sendPasswordReset = async (email: string) => {
    try {
      setError(null);
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: unknown) {
      const e = err as { code?: string; message?: string };
      console.error('Password reset error:', err);
      if (e.code === 'auth/user-not-found') {
        setError('No account located with this email address.');
      } else {
        setError(e.message || 'Unable to send password reset dispatch.');
      }
      throw err;
    }
  };

  const refreshClaims = async () => {
    if (auth.currentUser) {
      setLoading(true);
      await evaluateUserPrivileges(auth.currentUser, true);
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setProfile(null);
      setClaims(null);
      setIsAdmin(false);
      setIsEmailVerified(false);
    } catch (err: unknown) {
      const e = err as { message?: string };
      console.error('Sign-out error:', err);
      setError(e.message || 'Unable to sign out.');
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        claims,
        isAdmin,
        isEmailVerified,
        loading,
        signInWithGoogle,
        signInWithEmail,
        sendPasswordReset,
        refreshClaims,
        signOut,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
