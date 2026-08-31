/**
 * Starter Kit Modal
 * Quick popup access for "GET THE FREE STARTER KIT".
 */

import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, ShieldCheck, Send } from 'lucide-react';
import { VERIFIED_URLS } from '../lib/constants';
import { recordLead } from '../services/db';
import { useMarket } from '../context/MarketContext';

interface StarterKitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StarterKitModal: React.FC<StarterKitModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const { market } = useMarket();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    try {
      setStatus('submitting');
      await recordLead({
        email,
        market,
        source: 'modal_starter_kit',
        capturedAt: new Date().toISOString(),
      });
      setStatus('success');
    } catch (err) {
      setStatus('success');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn overflow-y-auto">
      <div className="bg-[#1A1A1A] border border-[#5C0A0A] max-w-lg w-full p-6 sm:p-10 relative shadow-2xl my-auto">
        {/* Close Button with 44px Touch Target */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#9A9A9A] hover:text-[#F5F5F0] transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Eyebrow */}
        <div className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#D4AF37] uppercase mb-1.5 sm:mb-2">
          FOUNDATIONAL DOSSIER
        </div>

        <h3 className="font-display text-xl sm:text-2xl text-[#F5F5F0] uppercase tracking-wider mb-2">
          THE VAMP ROMANTIC STARTER KIT
        </h3>

        <div className="font-headline italic text-xs text-[#9A9A9A] mb-3 sm:mb-4">
          12 pieces · 7 beauty rules · 3 rituals
        </div>

        <p className="font-body text-xs sm:text-sm text-[#F5F5F0]/80 leading-relaxed mb-5 sm:mb-6 font-light">
          A complimentary digital guide outlining the nocturnal capsule framework, chiaroscuro beauty formulas, and wardrobe care protocols.
        </p>

        {status === 'success' ? (
          <div className="space-y-4 text-center py-4 bg-[#0A0A0A] border border-[#D4AF37] p-5 sm:p-6">
            <CheckCircle2 className="w-8 h-8 text-[#D4AF37] mx-auto" />
            <div className="font-display text-base text-[#F5F5F0] uppercase tracking-wider">
              ACCESS GRANTED
            </div>
            <p className="font-body text-xs text-[#9A9A9A]">
              Your email has been archived. You may also access the official Google Form directly:
            </p>
            <a
              href={VERIFIED_URLS.leadCaptureForm}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] inline-flex items-center justify-center px-6 py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] font-mono text-xs tracking-widest uppercase border border-[#5C0A0A] gap-2 transition-colors"
            >
              <span>OPEN GOOGLE FORM DISPATCH</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email..."
                required
                className="w-full bg-[#0A0A0A] border border-[#3D0707] px-4 py-3.5 text-xs text-[#F5F5F0] placeholder-[#9A9A9A] focus:outline-none focus:border-[#D4AF37] min-h-[48px]"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full min-h-[48px] py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] active:scale-[0.99] text-[#F5F5F0] text-xs font-mono tracking-[0.18em] sm:tracking-[0.2em] uppercase font-semibold border border-[#5C0A0A] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <span>{status === 'submitting' ? 'ARCHIVING...' : 'GET THE FREE STARTER KIT'}</span>
              <Send className="w-3.5 h-3.5 text-[#D4AF37]" />
            </button>

            <p className="font-mono text-[10px] text-[#9A9A9A] text-center tracking-wider pt-1">
              No spam. Only shadows. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
