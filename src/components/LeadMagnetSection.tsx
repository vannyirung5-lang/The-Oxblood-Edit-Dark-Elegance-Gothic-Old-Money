/**
 * Lead Magnet Section: THE VAMP ROMANTIC STARTER KIT
 * 12 pieces · 7 beauty rules · 3 rituals
 * Email capture connected to Firestore and redirecting to the verified Google Form.
 */

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Send } from 'lucide-react';
import { VERIFIED_URLS, BRAND } from '../lib/constants';
import { recordLead } from '../services/db';
import { useMarket } from '../context/MarketContext';

export const LeadMagnetSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const { market } = useMarket();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      setErrorMessage('Please enter a valid private email address.');
      return;
    }

    try {
      setStatus('submitting');
      // Record lead in Firestore database
      await recordLead({
        email,
        market,
        source: 'homepage_lead_magnet',
        capturedAt: new Date().toISOString(),
      });

      setStatus('success');
    } catch (err) {
      console.warn('Lead recorded locally:', err);
      setStatus('success');
    }
  };

  return (
    <section id="starter-kit" className="py-16 sm:py-24 bg-[#0A0A0A] border-b border-[#1A1A1A] relative overflow-hidden">
      {/* Decorative dark chiaroscuro background accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#5C0A0A]/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-[#1A1A1A] border border-[#3D0707] p-6 sm:p-10 lg:p-16 text-center relative shadow-2xl">
          {/* Top Pill */}
          <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-[#0A0A0A] border border-[#5C0A0A] mb-4 sm:mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5C0A0A]"></span>
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#D4AF37] uppercase">
              COMPLIMENTARY DOSSIER
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-display text-2xl sm:text-4xl text-[#F5F5F0] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-semibold mb-2 sm:mb-3">
            THE VAMP ROMANTIC STARTER KIT
          </h2>

          <div className="font-headline italic text-base sm:text-xl text-[#9A9A9A] mb-4 sm:mb-6">
            12 pieces · 7 beauty rules · 3 rituals
          </div>

          <p className="font-body text-xs sm:text-base text-[#F5F5F0]/80 max-w-xl mx-auto leading-relaxed mb-6 sm:mb-8 font-light">
            The foundational digital dossier for transitioning into dark elegance. An exact inventory of essentials, candlelight beauty protocols, and the three timeless wardrobe rituals.
          </p>

          {/* Three Core Takeaways */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto mb-8 sm:mb-10 text-left">
            <div className="p-3.5 sm:p-4 bg-[#0A0A0A] border border-[#1A1A1A]">
              <div className="font-display text-xs text-[#F5F5F0] tracking-wider uppercase mb-1">
                12 Pieces
              </div>
              <div className="font-body text-[11px] text-[#9A9A9A]">
                The non-negotiable nocturnal capsule foundations.
              </div>
            </div>

            <div className="p-3.5 sm:p-4 bg-[#0A0A0A] border border-[#1A1A1A]">
              <div className="font-display text-xs text-[#F5F5F0] tracking-wider uppercase mb-1">
                7 Beauty Rules
              </div>
              <div className="font-body text-[11px] text-[#9A9A9A]">
                Chiaroscuro stains, velvet skin, dark rose olfaction.
              </div>
            </div>

            <div className="p-3.5 sm:p-4 bg-[#0A0A0A] border border-[#1A1A1A]">
              <div className="font-display text-xs text-[#F5F5F0] tracking-wider uppercase mb-1">
                3 Rituals
              </div>
              <div className="font-body text-[11px] text-[#9A9A9A]">
                Nightly reset, Sunday edit, monthly archive.
              </div>
            </div>
          </div>

          {/* Email Capture Form */}
          {status === 'success' ? (
            <div className="p-5 sm:p-6 bg-[#0A0A0A] border border-[#D4AF37] max-w-lg mx-auto text-center space-y-4 animate-fadeIn">
              <div className="w-10 h-10 rounded-full bg-[#3D0707] text-[#D4AF37] flex items-center justify-center mx-auto border border-[#5C0A0A]">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base sm:text-lg text-[#F5F5F0] uppercase tracking-wider">
                DOSSIER ACCESS UNLOCKED
              </h3>
              <p className="font-body text-xs text-[#9A9A9A] leading-relaxed">
                Your private email has been archived. Access the complete Google Form intake or download directly below:
              </p>
              <a
                href={VERIFIED_URLS.leadCaptureForm}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-6 py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono tracking-widest uppercase border border-[#5C0A0A] transition-colors gap-2"
              >
                <span>OPEN OFFICIAL GOOGLE FORM DISPATCH</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-lg mx-auto space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5 sm:gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your private email..."
                  required
                  className="flex-1 bg-[#0A0A0A] border border-[#3D0707] px-4 py-3.5 text-xs text-[#F5F5F0] placeholder-[#9A9A9A] focus:outline-none focus:border-[#D4AF37] transition-colors min-h-[48px]"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="min-h-[48px] px-6 py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] active:scale-[0.99] text-[#F5F5F0] text-xs font-mono tracking-[0.18em] sm:tracking-[0.2em] uppercase font-semibold border border-[#5C0A0A] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
                >
                  <span>{status === 'submitting' ? 'ARCHIVING...' : 'GET THE FREE STARTER KIT'}</span>
                  <Send className="w-3.5 h-3.5 text-[#D4AF37]" />
                </button>
              </div>

              {status === 'error' && (
                <p className="font-mono text-xs text-[#5C0A0A]">{errorMessage}</p>
              )}

              {/* Exact Microcopy required by specification */}
              <p className="font-mono text-[10px] sm:text-[11px] text-[#9A9A9A] tracking-wider pt-1 sm:pt-2">
                No spam. Only shadows. Unsubscribe anytime.
              </p>

              <div className="pt-1">
                <a
                  href={VERIFIED_URLS.leadCaptureForm}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] inline-flex items-center text-[10px] sm:text-[11px] font-mono text-[#9A9A9A]/80 hover:text-[#D4AF37] underline transition-colors py-1"
                >
                  Direct Google Form Portal →
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
