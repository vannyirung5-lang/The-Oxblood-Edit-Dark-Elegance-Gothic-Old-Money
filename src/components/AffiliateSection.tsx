/**
 * Affiliate Edit Commerce Block
 * Curated hardware, silk, and tailoring accessories with verified affiliate links.
 * Disclosure MUST appear exactly as specified.
 */

import React from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { AffiliateLink } from '../types';
import { VERIFIED_URLS, BRAND } from '../lib/constants';
import { useMarket } from '../context/MarketContext';

interface AffiliateSectionProps {
  affiliateLinks: AffiliateLink[];
}

export const AffiliateSection: React.FC<AffiliateSectionProps> = ({ affiliateLinks }) => {
  const { market } = useMarket();

  // Filter links for current market
  const visibleLinks = affiliateLinks.filter(
    (link) => market === 'Both' || link.market === 'Both' || link.market === market
  );

  return (
    <section id="affiliate-edit" className="py-16 sm:py-24 bg-[#1A1A1A]/30 border-b border-[#1A1A1A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 pb-5 sm:pb-6 border-b border-[#1A1A1A]">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] tracking-[0.25em] sm:tracking-[0.3em] text-[#D4AF37] uppercase mb-1 sm:mb-2">
              CURATED HARDWARE & ARTIFACTS
            </div>
            <h2 className="font-display text-2xl sm:text-4xl text-[#F5F5F0] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-semibold">
              THE AFFILIATE EDIT
            </h2>
          </div>
          <p className="font-body text-xs sm:text-sm text-[#9A9A9A] max-w-md mt-3 md:mt-0 font-light">
            Selected silk foundations, kidskin leather, and antique bronze details sourced for dark elegance.
          </p>
        </div>

        {/* Affiliate Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleLinks.map((item) => (
            <a
              key={item.id}
              href={item.url || VERIFIED_URLS.affiliateAmazon}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#0A0A0A] border border-[#1A1A1A] hover:border-[#5C0A0A] transition-all duration-300 p-4 flex flex-col justify-between"
            >
              <div>
                {/* Product Image */}
                <div className="relative h-64 overflow-hidden mb-4 bg-[#1A1A1A]">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent"></div>
                  
                  <div className="absolute top-2 right-2 p-1.5 bg-[#0A0A0A]/80 border border-[#1A1A1A] text-[#D4AF37] group-hover:bg-[#5C0A0A] group-hover:text-[#F5F5F0] transition-colors">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Metadata */}
                <div className="font-mono text-[9px] tracking-widest text-[#9A9A9A] uppercase mb-1">
                  {item.category}
                </div>

                <h3 className="font-display text-sm text-[#F5F5F0] group-hover:text-[#D4AF37] transition-colors uppercase tracking-wider mb-2">
                  {item.title}
                </h3>

                <p className="font-body text-xs text-[#9A9A9A] line-clamp-2 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              {/* Price & CTA */}
              <div className="pt-3 border-t border-[#1A1A1A] flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#F5F5F0]">
                  {item.priceEstimate || 'Curated Artifact'}
                </span>
                <span className="font-mono text-[10px] text-[#D4AF37] tracking-widest uppercase">
                  VIEW ON AMAZON →
                </span>
              </div>
            </a>
          ))}
        </div>

        {/* Mandatory Exact Disclosure */}
        <div className="mt-12 p-4 bg-[#0A0A0A] border border-[#1A1A1A] text-center max-w-2xl mx-auto">
          <p className="font-mono text-[11px] text-[#9A9A9A] tracking-wider leading-relaxed">
            {BRAND.affiliateDisclosure}
          </p>
        </div>
      </div>
    </section>
  );
};
