/**
 * Lead capture: The Sunday Dispatch + waitlist for The Oxblood Code.
 * Connected to /api/subscribe (Neon + Resend, double opt-in).
 */

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { subscribeToNewsletter } from '../lib/newsletter';
import { useMarket } from '../context/MarketContext';

type Status = 'idle' | 'submitting' | 'pending' | 'already' | 'confirmed' | 'error';

export const LeadMagnetSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const { market } = useMarket();

  useEffect(() => {
    const confirmed = new URLSearchParams(window.location.search).get('confirmed');
    if (confirmed === 'ok') setStatus('confirmed');
    if (confirmed === 'already') setStatus('already');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.includes('@')) {
      setStatus('error');
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (!consent) {
      setStatus('error');
      setErrorMessage('Tick the box so we know you actually want the letters.');
      return;
    }

    try {
      setStatus('submitting');
      const result = await subscribeToNewsletter({
        email,
        market: market === 'UK' ? 'UK' : 'US',
        source: 'homepage_dispatch',
      });
      setStatus(result.already ? 'already' : 'pending');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Something failed. Try again.');
    }
  };

  const message: Record<string, { title: string; body: string }> = {
    pending: {
      title: 'ONE MORE STEP',
      body: 'We have sent a confirmation to your inbox. Click the button inside and the letters begin. If nothing arrives within two minutes, check your spam folder.',
    },
    already: {
      title: 'ALREADY WITH US',
      body: 'That address is already on the list. Nothing further is needed.',
    },
    confirmed: {
      title: 'YOUR PLACE IS CONFIRMED',
      body: 'The first letter is on its way. The next arrives on Sunday.',
    },
  };

  const done = status === 'pending' || status === 'already' || status === 'confirmed';

  return (
    <section id="dispatch" className="py-16 sm:py-24 bg-[#0A0A0A] border-b border-[#1A1A1A] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#5C0A0A]/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-[#1A1A1A] border border-[#3D0707] p-6 sm:p-10 lg:p-16 text-center relative shadow-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-[#0A0A0A] border border-[#5C0A0A] mb-4 sm:mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5C0A0A]"></span>
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.25em] text-[#D4AF37] uppercase">
              THE SUNDAY DISPATCH
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-4xl text-[#F5F5F0] tracking-[0.15em] uppercase font-semibold mb-2 sm:mb-3">
            ONE LETTER. EVERY SUNDAY.
          </h2>

          <div className="font-headline italic text-base sm:text-xl text-[#9A9A9A] mb-4 sm:mb-6">
            On dark dressing, the pieces worth the money, and the ones that are not.
          </div>

          <p className="font-body text-xs sm:text-base text-[#F5F5F0]/80 max-w-xl mx-auto leading-relaxed mb-6 sm:mb-8 font-light">
            Readers on the list are told first when The Oxblood Code opens at $27, before anyone else. No shopping lists of brand names. No trend reports. One edited letter a week, written from the desk.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto mb-8 sm:mb-10 text-left">
            <div className="p-3.5 sm:p-4 bg-[#0A0A0A] border border-[#1A1A1A]">
              <div className="font-display text-xs text-[#F5F5F0] tracking-wider uppercase mb-1">The Rule</div>
              <div className="font-body text-[11px] text-[#9A9A9A]">One principle of dark dressing, explained properly.</div>
            </div>
            <div className="p-3.5 sm:p-4 bg-[#0A0A0A] border border-[#1A1A1A]">
              <div className="font-display text-xs text-[#F5F5F0] tracking-wider uppercase mb-1">The Piece</div>
              <div className="font-body text-[11px] text-[#9A9A9A]">One garment worth buying, at three honest budgets.</div>
            </div>
            <div className="p-3.5 sm:p-4 bg-[#0A0A0A] border border-[#1A1A1A]">
              <div className="font-display text-xs text-[#F5F5F0] tracking-wider uppercase mb-1">The Refusal</div>
              <div className="font-body text-[11px] text-[#9A9A9A]">One thing everyone is buying that you should not.</div>
            </div>
          </div>

          {done ? (
            <div className="p-5 sm:p-6 bg-[#0A0A0A] border border-[#D4AF37] max-w-lg mx-auto text-center space-y-4">
              <div className="w-10 h-10 rounded-full bg-[#3D0707] text-[#D4AF37] flex items-center justify-center mx-auto border border-[#5C0A0A]">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base sm:text-lg text-[#F5F5F0] uppercase tracking-wider">
                {message[status].title}
              </h3>
              <p className="font-body text-xs text-[#9A9A9A] leading-relaxed">{message[status].body}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-lg mx-auto space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5 sm:gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  autoComplete="email"
                  className="flex-1 bg-[#0A0A0A] border border-[#3D0707] px-4 py-3.5 text-xs text-[#F5F5F0] placeholder-[#9A9A9A] focus:outline-none focus:border-[#D4AF37] transition-colors min-h-[48px]"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="min-h-[48px] px-6 py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] active:scale-[0.99] text-[#F5F5F0] text-xs font-mono tracking-[0.2em] uppercase font-semibold border border-[#5C0A0A] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
                >
                  <span>{status === 'submitting' ? 'SENDING...' : 'JOIN THE DISPATCH'}</span>
                  <Send className="w-3.5 h-3.5 text-[#D4AF37]" />
                </button>
              </div>

              <label className="flex items-start gap-2.5 text-left max-w-lg mx-auto cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#5C0A0A]"
                />
                <span className="font-body text-[11px] sm:text-xs text-[#9A9A9A] leading-relaxed">
                  Yes, send me The Sunday Dispatch and tell me when The Oxblood Code opens.
                </span>
              </label>

              {status === 'error' && (
                <p className="font-mono text-xs text-[#D4AF37]">{errorMessage}</p>
              )}

              <p className="font-mono text-[10px] sm:text-[11px] text-[#9A9A9A] tracking-wider pt-1">
                One letter a week. Unsubscribe in one click. We never sell your address.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
