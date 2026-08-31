/**
 * Secure Non-Public Administrative Login Gateway
 * Interfaces with Firebase Auth and evaluates Custom Claims for Firestore Security Rules.
 *
 * THE OXBLOOD EDIT — MMXXVI
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  LogOut,
  X,
  Sparkles,
  Fingerprint,
  Info,
} from 'lucide-react';
import { useAuth, AUTHORIZED_ADMIN_EMAILS } from '../../context/AuthContext';

interface AdminLoginProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const {
    user,
    profile,
    claims,
    isAdmin,
    isEmailVerified,
    loading: authLoading,
    signInWithGoogle,
    signInWithEmail,
    sendPasswordReset,
    refreshClaims,
    signOut,
    error: authError,
    clearError,
  } = useAuth();

  // Mode states: 'signin' | 'reset'
  const [mode, setMode] = useState<'signin' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Clear errors when switching modes or inputs
  useEffect(() => {
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
  }, [mode, clearError]);

  // If already logged in and confirmed admin, trigger onSuccess if provided
  useEffect(() => {
    if (user && isAdmin && onSuccess) {
      // Allow brief display or direct callback
      const timer = setTimeout(() => {
        onSuccess();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [user, isAdmin, onSuccess]);

  // Handle ESC key to dismiss if allowed
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    try {
      setSubmitting(true);
      setLocalError(null);
      await signInWithGoogle();
    } catch (err: unknown) {
      const e = err as { message?: string };
      setLocalError(e.message || 'Google authentication interrupted.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError('Please enter both administrative email and password.');
      return;
    }

    try {
      setSubmitting(true);
      setLocalError(null);
      await signInWithEmail(email, password);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setLocalError(e.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setLocalError('Please enter your administrative email address.');
      return;
    }

    try {
      setSubmitting(true);
      setLocalError(null);
      await sendPasswordReset(email);
      setSuccessMessage('Password recovery dispatch transmitted. Check your inbox.');
      setTimeout(() => {
        setMode('signin');
        setSuccessMessage(null);
      }, 4000);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setLocalError(e.message || 'Unable to dispatch recovery instructions.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefreshSecurityClaims = async () => {
    try {
      setSubmitting(true);
      await refreshClaims();
      setSuccessMessage('Security claims re-evaluated and refreshed.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: unknown) {
      const e = err as { message?: string };
      setLocalError(e.message || 'Failed to refresh token claims.');
    } finally {
      setSubmitting(false);
    }
  };

  // Case 1: Authenticated and has full admin privileges
  if (user && isAdmin) {
    return (
      <div
        id="admin-login-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Editorial Command Centre Authentication"
        className="fixed inset-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
      >
        <div className="max-w-md w-full p-8 bg-[#141414] border border-[#5C0A0A] space-y-6 text-center shadow-2xl relative">
          {onClose && (
            <button
              id="admin-login-close-btn"
              onClick={onClose}
              className="absolute top-4 right-4 text-[#9A9A9A] hover:text-[#F5F5F0] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="w-14 h-14 rounded-full bg-[#5C0A0A]/20 border border-[#5C0A0A] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-[#D4AF37]" />
          </div>

          <div>
            <div className="font-mono text-[10px] tracking-[0.3em] text-[#D4AF37] uppercase">
              SECURITY CLEARANCE ACTIVE
            </div>
            <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-widest mt-1">
              ADMINISTRATOR AUTHENTICATED
            </h2>
            <p className="font-body text-xs text-[#9A9A9A] mt-2">
              Identity verified with root administrator clearance. Full read and write privileges granted across all collections.
            </p>
          </div>

          {/* User badge */}
          <div className="p-3.5 bg-[#0A0A0A] border border-[#1A1A1A] text-left space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[11px] text-[#9A9A9A]">AUTHENTICATED IDENTITY</span>
              <span className="px-2 py-0.5 bg-[#5C0A0A]/40 text-[#D4AF37] border border-[#5C0A0A] font-mono text-[10px] uppercase">
                ROLE: {profile?.role?.toUpperCase() || 'ADMIN'}
              </span>
            </div>
            <div className="font-mono text-xs text-[#F5F5F0] truncate">{user.email}</div>
            <div className="flex items-center gap-3 pt-1 text-[10px] font-mono text-[#9A9A9A]">
              <span>UID: {user.uid.slice(0, 10)}...</span>
              <span>•</span>
              <span className={isEmailVerified ? 'text-emerald-400' : 'text-amber-400'}>
                {isEmailVerified ? 'EMAIL VERIFIED' : 'UNVERIFIED EMAIL'}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              id="admin-login-signout-btn"
              onClick={() => signOut()}
              className="flex-1 py-3 bg-[#0A0A0A] hover:bg-[#1A1A1A] text-[#9A9A9A] hover:text-[#F5F5F0] border border-[#1A1A1A] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>SIGN OUT</span>
            </button>
            {onSuccess ? (
              <button
                id="admin-login-continue-btn"
                onClick={onSuccess}
                className="flex-1 py-3 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] border border-[#5C0A0A] font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
              >
                <span>ENTER PORTAL</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
              </button>
            ) : onClose ? (
              <button
                id="admin-login-close-portal-btn"
                onClick={onClose}
                className="flex-1 py-3 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] border border-[#5C0A0A] font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer"
              >
                CLOSE
              </button>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Logged in but lacks admin role context (Restricted Quarantine)
  if (user && !isAdmin && !authLoading) {
    return (
      <div
        id="admin-login-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Access Restricted"
        className="fixed inset-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
      >
        <div className="max-w-md w-full p-8 bg-[#141414] border border-[#5C0A0A] space-y-6 text-center shadow-2xl relative">
          {onClose && (
            <button
              id="admin-restricted-close-btn"
              onClick={onClose}
              className="absolute top-4 right-4 text-[#9A9A9A] hover:text-[#F5F5F0] transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="w-14 h-14 rounded-full bg-[#5C0A0A]/20 border border-[#5C0A0A] mx-auto flex items-center justify-center">
            <AlertCircle className="w-7 h-7 text-[#5C0A0A]" />
          </div>

          <div>
            <div className="font-mono text-[10px] tracking-[0.3em] text-[#5C0A0A] uppercase">
              INSUFFICIENT ADMINISTRATIVE CLAIMS
            </div>
            <h2 className="font-display text-xl text-[#F5F5F0] uppercase tracking-wider mt-1">
              ACCESS RESTRICTED
            </h2>
            <p className="font-body text-xs text-[#9A9A9A] mt-2">
              The identity <span className="text-[#F5F5F0] font-mono">{user.email}</span> does not possess verified administrator claims in the Firestore security context.
            </p>
          </div>

          {/* Diagnostic Claims Box */}
          <div className="p-3.5 bg-[#0A0A0A] border border-[#1A1A1A] text-left space-y-1.5 text-xs font-mono">
            <div className="flex justify-between text-[11px] text-[#9A9A9A]">
              <span>AUTHENTICATED ROLE:</span>
              <span className="text-amber-400 font-semibold">{profile?.role?.toUpperCase() || 'READER'}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[#9A9A9A]">
              <span>CUSTOM CLAIM (admin):</span>
              <span className="text-[#9A9A9A]">{claims?.admin ? 'TRUE' : 'NONE'}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[#9A9A9A]">
              <span>EMAIL VERIFIED:</span>
              <span className={isEmailVerified ? 'text-emerald-400' : 'text-amber-400'}>
                {isEmailVerified ? 'YES' : 'NO'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              id="admin-recheck-claims-btn"
              onClick={handleRefreshSecurityClaims}
              disabled={submitting}
              className="w-full py-2.5 bg-[#1A1A1A] hover:bg-[#2A2A2A] text-[#D4AF37] border border-[#3D0707] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${submitting ? 'animate-spin' : ''}`} />
              <span>RE-EVALUATE CLAIMS</span>
            </button>

            <div className="flex gap-3 pt-1">
              <button
                id="admin-switch-account-btn"
                onClick={() => signOut()}
                className="flex-1 py-2.5 bg-[#0A0A0A] text-[#9A9A9A] hover:text-[#F5F5F0] border border-[#1A1A1A] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>SWITCH ACCOUNT</span>
              </button>
              {onClose && (
                <button
                  id="admin-back-to-storefront-btn"
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  RETURN TO SITE
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Unauthenticated Login Form
  return (
    <div
      id="admin-login-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Editorial Command Centre Login"
      className="fixed inset-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn overflow-y-auto"
    >
      <div className="max-w-md w-full my-8 p-6 sm:p-8 bg-[#141414] border border-[#3D0707] space-y-6 shadow-2xl relative text-[#F5F5F0]">
        {onClose && (
          <button
            id="admin-login-modal-close"
            onClick={onClose}
            className="absolute top-4 right-4 text-[#9A9A9A] hover:text-[#F5F5F0] transition-colors cursor-pointer p-1"
            aria-label="Close Login Modal"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Security Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#5C0A0A]/20 border border-[#5C0A0A] mx-auto flex items-center justify-center">
            <Lock className="w-6 h-6 text-[#D4AF37]" />
          </div>
          <div className="font-mono text-[10px] tracking-[0.3em] text-[#D4AF37] uppercase">
            NON-PUBLIC EDITORIAL GATEWAY
          </div>
          <h2 className="font-display text-xl sm:text-2xl text-[#F5F5F0] uppercase tracking-widest">
            THE OXBLOOD EDIT
          </h2>
          <p className="font-body text-xs text-[#9A9A9A] max-w-xs mx-auto">
            Authorized administrator authentication for CMS publications, Cloud Storage binaries, and database controls.
          </p>
        </div>

        {/* Error / Feedback Alerts */}
        {(localError || authError) && (
          <div className="p-3 bg-[#5C0A0A]/30 border border-[#5C0A0A] text-xs text-[#F5F5F0] flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
            <div className="font-mono text-[11px] leading-relaxed">
              {localError || authError}
            </div>
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-950/40 border border-emerald-700 text-xs text-emerald-200 flex items-start gap-2.5 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="font-mono text-[11px] leading-relaxed">{successMessage}</div>
          </div>
        )}

        {/* Mode: Sign In */}
        {mode === 'signin' ? (
          <div className="space-y-5">
            {/* Primary SSO: Google Authentication */}
            <button
              id="admin-google-signin-btn"
              type="button"
              onClick={handleGoogleSignIn}
              disabled={submitting || authLoading}
              className="w-full py-3.5 px-4 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] font-mono text-xs uppercase tracking-widest border border-[#5C0A0A] flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-lg active:scale-[0.99] disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>{submitting ? 'AUTHENTICATING...' : 'AUTHENTICATE WITH GOOGLE SSO'}</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-[#1A1A1A] w-full"></div>
              <span className="bg-[#141414] px-3 font-mono text-[10px] text-[#9A9A9A] uppercase tracking-widest">
                OR CREDENTIALS
              </span>
              <div className="border-t border-[#1A1A1A] w-full"></div>
            </div>

            {/* Secondary: Email & Password Form */}
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div className="space-y-1">
                <label className="block font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                  ADMINISTRATIVE EMAIL
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#9A9A9A] absolute left-3 top-3" />
                  <input
                    id="admin-email-input"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="editor@theoxbloodedit.com"
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4AF37] pl-9 pr-3 py-2.5 text-xs text-[#F5F5F0] placeholder-[#4A4A4A] outline-none font-mono transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                    MASTER PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={() => setMode('reset')}
                    className="text-[10px] font-mono text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    Recover Password
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#9A9A9A] absolute left-3 top-3" />
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4AF37] pl-9 pr-10 py-2.5 text-xs text-[#F5F5F0] placeholder-[#4A4A4A] outline-none font-mono transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-[#9A9A9A] hover:text-[#F5F5F0] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                id="admin-email-signin-btn"
                type="submit"
                disabled={submitting || authLoading}
                className="w-full py-3 bg-[#1A1A1A] hover:bg-[#252525] hover:border-[#D4AF37] text-[#F5F5F0] font-mono text-xs uppercase tracking-widest border border-[#3D0707] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Fingerprint className="w-4 h-4 text-[#D4AF37]" />
                <span>{submitting ? 'VALIDATING CLAIMS...' : 'SIGN IN WITH PASSWORD'}</span>
              </button>
            </form>
          </div>
        ) : (
          /* Mode: Password Reset */
          <form onSubmit={handlePasswordReset} className="space-y-4">
            <div className="p-3 bg-[#0A0A0A] border border-[#1A1A1A] text-xs font-mono text-[#9A9A9A] leading-relaxed">
              Enter your registered administrator email to dispatch a secure password recovery dispatch from Firebase Auth.
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                ADMINISTRATOR EMAIL
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#9A9A9A] absolute left-3 top-3" />
                <input
                  id="admin-reset-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="editor@theoxbloodedit.com"
                  className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4AF37] pl-9 pr-3 py-2.5 text-xs text-[#F5F5F0] placeholder-[#4A4A4A] outline-none font-mono transition-colors"
                />
              </div>
            </div>

            <button
              id="admin-dispatch-reset-btn"
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] font-mono text-xs uppercase tracking-widest border border-[#5C0A0A] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shadow-md"
            >
              <Mail className="w-4 h-4 text-[#D4AF37]" />
              <span>{submitting ? 'DISPATCHING...' : 'DISPATCH RECOVERY LINK'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('signin')}
              className="w-full text-center font-mono text-[11px] text-[#9A9A9A] hover:text-[#F5F5F0] pt-1 underline cursor-pointer"
            >
              Return to Authentication
            </button>
          </form>
        )}

        {/* Security Clearance Footnote & Diagnostics Toggle */}
        <div className="pt-2 border-t border-[#1A1A1A] space-y-2 text-center">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#9A9A9A]">
            <span>PROTOCOL: MMXXVI-AUTH</span>
            <button
              type="button"
              onClick={() => setShowDiagnostics(!showDiagnostics)}
              className="text-[#D4AF37] hover:underline cursor-pointer flex items-center gap-1"
            >
              <Info className="w-3 h-3" />
              <span>{showDiagnostics ? 'Hide Specs' : 'Security Specs'}</span>
            </button>
          </div>

          {showDiagnostics && (
            <div className="p-3 bg-[#0A0A0A] border border-[#1A1A1A] text-left text-[10px] font-mono space-y-1 text-[#9A9A9A] animate-fadeIn">
              <div className="text-[#D4AF37] uppercase font-semibold">Security Architecture:</div>
              <div>• Target Auth Realm: Firebase Auth (Identity Toolkit)</div>
              <div>• Evaluates: <code className="text-[#F5F5F0]">request.auth.token.admin == true</code></div>
              <div>• Root Whitelist: <code className="text-[#F5F5F0]">{AUTHORIZED_ADMIN_EMAILS[0]}</code></div>
              <div>• Cross-check: Firestore <code className="text-[#F5F5F0]">users/$(uid).role == "admin"</code></div>
              <div>• Storage Access: Restricted to verified admin claims</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
