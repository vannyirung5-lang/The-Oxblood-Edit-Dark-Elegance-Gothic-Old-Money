/**
 * The Edit Grid Component
 * Asymmetric editorial magazine spread with the four pillars:
 * FASHION, BEAUTY, INTERIORS, THRIFT.
 */

import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Category } from '../types';
import { useMarket } from '../context/MarketContext';

interface TheEditGridProps {
  categories: Category[];
  onSelectCategory: (categorySlug: string) => void;
}

export const TheEditGrid: React.FC<TheEditGridProps> = ({
  categories,
  onSelectCategory,
}) => {
  const { t, market } = useMarket();

  const editorialHighlights = [
    {
      slug: 'fashion',
      label: 'FASHION',
      issueNo: 'DOSSIER 01',
      title: 'Vamp Romantic Tailoring & Fluid Silk',
      subtext: market === 'UK' 
        ? 'Bias-cut mulberry silk slips, tailored velvet jackets, and structured outerwear for rain-slicked London stone.'
        : 'Bias-cut mulberry silk slips, tailored velvet jackets, and structured outerwear for late autumn evenings.',
      image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80',
      accent: '12-Piece Capsule Foundation',
      colSpan: 'lg:col-span-7',
      height: 'min-h-[480px]',
    },
    {
      slug: 'beauty',
      label: 'BEAUTY',
      issueNo: 'DOSSIER 02',
      title: 'Chiaroscuro Pigment & Velvet Skin',
      subtext: 'Stained blackberry lips, alabaster textures, and dark Bulgarian rose olfaction. Beauty like candlelight.',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80',
      accent: '7 Nocturnal Protocols',
      colSpan: 'lg:col-span-5',
      height: 'min-h-[480px]',
    },
    {
      slug: 'interiors',
      label: 'INTERIORS',
      issueNo: 'DOSSIER 03',
      title: 'Dark Walnut, Wax Candles & Heavy Velvet',
      subtext: 'Private libraries, low-placed tungsten illumination, tarnished brass, and sanctuary architecture.',
      image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
      accent: 'The Shadowed Sanctuary',
      colSpan: 'lg:col-span-5',
      height: 'min-h-[440px]',
    },
    {
      slug: 'thrift',
      label: 'THRIFT',
      issueNo: 'DOSSIER 04',
      title: market === 'UK' ? 'Charity Shop Codes & Vintage Savile Row' : 'Thrift Store Curation & Heritage American Wool',
      subtext: market === 'UK'
        ? 'Navigating Chelsea and Marylebone charity shops for 100% Melton wool and hallmarked signets.'
        : 'Sourcing heavyweight wool coats, vintage cashmere sweaters, and antique brass buckles.',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
      accent: 'The Archival Hunt',
      colSpan: 'lg:col-span-7',
      height: 'min-h-[440px]',
    },
  ];

  return (
    <section id="the-edit" className="py-16 sm:py-24 bg-[#0A0A0A] border-b border-[#1A1A1A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-16 pb-5 sm:pb-6 border-b border-[#1A1A1A]">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] tracking-[0.25em] sm:tracking-[0.3em] text-[#D4AF37] uppercase mb-1 sm:mb-2">
              THE EDITORIAL ARCHIVE
            </div>
            <h2 className="font-display text-2xl sm:text-4xl text-[#F5F5F0] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-semibold">
              THE EDIT
            </h2>
          </div>
          <p className="font-headline italic text-[#9A9A9A] text-sm sm:text-lg mt-3 md:mt-0 max-w-md text-left md:text-right">
            Four pillars of dark elegance. No costume gothic. Only deliberate silhouettes.
          </p>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">
          {editorialHighlights.map((item, idx) => (
            <div
              key={item.slug}
              onClick={() => onSelectCategory(item.slug)}
              className={`${item.colSpan} min-h-[360px] sm:min-h-[440px] ${item.height} group relative overflow-hidden bg-[#1A1A1A] border border-[#1A1A1A] hover:border-[#5C0A0A] active:border-[#D4AF37]/60 transition-all duration-500 cursor-pointer flex flex-col justify-between p-6 sm:p-8 lg:p-10`}
            >
              {/* Background Image with Slow Hover Zoom */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover opacity-35 group-hover:opacity-45 group-hover:scale-105 transition-all duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/70 to-transparent"></div>
                <div className="absolute inset-0 bg-[#3D0707]/10 group-hover:bg-[#5C0A0A]/20 transition-colors duration-500"></div>
              </div>

              {/* Card Top Metadata */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#9A9A9A] uppercase px-2 sm:px-2.5 py-1 bg-[#0A0A0A]/80 border border-[#1A1A1A]">
                    {item.issueNo}
                  </span>
                  <span className="font-display text-xs tracking-[0.2em] text-[#D4AF37] uppercase font-semibold">
                    {item.label}
                  </span>
                </div>

                <div className="w-10 h-10 rounded-full border border-[#9A9A9A]/30 flex items-center justify-center text-[#F5F5F0] group-hover:border-[#D4AF37] group-hover:text-[#D4AF37] transition-colors bg-[#0A0A0A]/60 shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              {/* Card Bottom Editorial Typography */}
              <div className="relative z-10 mt-auto pt-10 sm:pt-16">
                <div className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#9A9A9A] uppercase mb-1.5 sm:mb-2">
                  {item.accent}
                </div>
                <h3 className="font-headline text-xl sm:text-2xl lg:text-3xl text-[#F5F5F0] group-hover:text-[#F5F5F0] transition-colors leading-snug mb-2 sm:mb-3">
                  {item.title}
                </h3>
                <p className="font-body text-xs sm:text-sm text-[#9A9A9A] leading-relaxed max-w-xl line-clamp-2">
                  {item.subtext}
                </p>
                <div className="mt-4 min-h-[44px] inline-flex items-center gap-2 text-xs font-mono text-[#D4AF37] tracking-widest uppercase group-hover:translate-x-1 transition-transform">
                  <span>READ THE DOSSIER</span>
                  <span>→</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
