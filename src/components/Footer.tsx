/**
 * Footer Component
 * Follows exact signature, verified email with note "a human reads every reply.",
 * legal/privacy and navigation links.
 */

import React, { useState } from 'react';
import { Mail, ArrowUpRight, Globe } from 'lucide-react';
import { BRAND, VERIFIED_URLS } from '../lib/constants';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenStarterKitModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenStarterKitModal,
}) => {
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  return (
    <footer className="bg-[#0A0A0A] border-t border-[#1A1A1A] text-[#9A9A9A] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 sm:gap-10 md:gap-12 pb-12 sm:pb-16 border-b border-[#1A1A1A]">
          {/* Brand Column */}
          <div className="sm:col-span-2 md:col-span-5 space-y-3 sm:space-y-4">
            <h3 className="font-display text-lg sm:text-xl text-[#F5F5F0] tracking-[0.2em] uppercase font-semibold">
              {BRAND.name}
            </h3>
            <div className="font-headline italic text-xs sm:text-sm text-[#D4AF37]">
              {BRAND.signature}
            </div>
            <p className="font-body text-xs text-[#9A9A9A] leading-relaxed max-w-sm font-light">
              {BRAND.positioning}
            </p>
            <div className="font-mono text-[10px] sm:text-[11px] text-[#9A9A9A]/80 tracking-wider">
              {BRAND.edition} · London & New York
            </div>
          </div>

          {/* Editorial Index */}
          <div className="sm:col-span-1 md:col-span-3 space-y-3">
            <div className="font-mono text-[11px] sm:text-xs text-[#F5F5F0] tracking-widest uppercase mb-3 sm:mb-4">
              EDITORIAL
            </div>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <button
                  onClick={() => onNavigate('the-edit')}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase cursor-pointer"
                >
                  THE EDIT
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('category-fashion')}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase cursor-pointer"
                >
                  FASHION
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('category-beauty')}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase cursor-pointer"
                >
                  BEAUTY
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('category-interiors')}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase cursor-pointer"
                >
                  INTERIORS
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('category-thrift')}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase cursor-pointer"
                >
                  THRIFT
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('journal')}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase cursor-pointer"
                >
                  JOURNAL
                </button>
              </li>
            </ul>
          </div>

          {/* Dossiers & Commerce */}
          <div className="sm:col-span-1 md:col-span-4 space-y-3 sm:space-y-4">
            <div className="font-mono text-[11px] sm:text-xs text-[#F5F5F0] tracking-widest uppercase mb-3 sm:mb-4">
              COMMERCE & DOSSIERS
            </div>
            <ul className="space-y-2.5 text-xs font-mono">
              <li>
                <a
                  href={VERIFIED_URLS.oxbloodCodeProduct}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] transition-colors uppercase gap-1.5"
                >
                  <span>THE OXBLOOD CODE ($27)</span>
                  <ArrowUpRight className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenStarterKitModal}
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] active:text-[#F5F5F0] transition-colors uppercase text-left cursor-pointer"
                >
                  THE VAMP ROMANTIC STARTER KIT (FREE)
                </button>
              </li>
              <li>
                <a
                  href={VERIFIED_URLS.pinterest}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[32px] inline-flex items-center hover:text-[#D4AF37] transition-colors uppercase gap-1.5"
                >
                  <span>PINTEREST ARCHIVE</span>
                  <ArrowUpRight className="w-3 h-3 text-[#D4AF37]" />
                </a>
              </li>
            </ul>

            {/* Verified Contact Box */}
            <div className="pt-3 sm:pt-4 border-t border-[#1A1A1A] space-y-1">
              <div className="font-mono text-[10px] sm:text-[11px] text-[#F5F5F0] uppercase tracking-wider">
                DIRECT INQUIRIES
              </div>
              <a
                href={VERIFIED_URLS.email}
                className="min-h-[36px] inline-flex items-center font-mono text-xs text-[#D4AF37] hover:underline gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{BRAND.contactEmail}</span>
              </a>
              <div className="font-headline italic text-[11px] text-[#9A9A9A]">
                "{BRAND.contactNote}"
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Privacy */}
        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] sm:text-xs font-mono gap-4 text-center sm:text-left">
          <div>
            <span>© {BRAND.name} · {BRAND.year}. All rights reserved.</span>
          </div>

          <div className="flex items-center justify-center space-x-6">
            <button
              onClick={() => setPrivacyModalOpen(true)}
              className="min-h-[44px] inline-flex items-center hover:text-[#F5F5F0] active:text-[#D4AF37] transition-colors underline cursor-pointer"
            >
              Privacy
            </button>
            <button
              onClick={() => onNavigate('journal')}
              className="min-h-[44px] inline-flex items-center hover:text-[#F5F5F0] active:text-[#D4AF37] transition-colors underline cursor-pointer"
            >
              Journal
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      {privacyModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1A1A1A] border border-[#3D0707] max-w-lg w-full p-8 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="font-display text-lg text-[#F5F5F0] uppercase tracking-wider">
              PRIVACY & EDITORIAL ETHICS
            </div>
            <p className="font-body text-xs text-[#9A9A9A] leading-relaxed">
              The Oxblood Edit respects the silence and anonymity of its readership.
            </p>
            <p className="font-body text-xs text-[#9A9A9A] leading-relaxed">
              1. <strong>Data Collection:</strong> We collect only email addresses explicitly provided for starter kit dispatches. No spam. Only shadows. You may unsubscribe at any time.
            </p>
            <p className="font-body text-xs text-[#9A9A9A] leading-relaxed">
              2. <strong>Affiliate Disclosures:</strong> {BRAND.affiliateDisclosure}
            </p>
            <p className="font-body text-xs text-[#9A9A9A] leading-relaxed">
              3. <strong>Contact:</strong> For privacy requests or inquiries, email <a href={VERIFIED_URLS.email} className="text-[#D4AF37] underline">{BRAND.contactEmail}</a>. A human reads every reply.
            </p>
            <div className="pt-4 text-right">
              <button
                onClick={() => setPrivacyModalOpen(false)}
                className="px-4 py-2 bg-[#5C0A0A] text-[#F5F5F0] font-mono text-xs uppercase"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
