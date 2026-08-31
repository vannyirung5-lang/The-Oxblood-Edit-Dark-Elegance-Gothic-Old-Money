/**
 * Pinterest Archive Section
 * Prominent editorial CTA to follow The Oxblood Edit on Pinterest.
 * Features the EXACT 7 Official Pinterest boards.
 */

import React from 'react';
import { ArrowUpRight, Pin, Sparkles } from 'lucide-react';
import { VERIFIED_URLS, OFFICIAL_PINTEREST_BOARDS, BRAND } from '../lib/constants';

export const PinterestSection: React.FC = () => {
  return (
    <section id="pinterest" className="py-16 sm:py-24 bg-[#0A0A0A] border-b border-[#1A1A1A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Banner Header */}
        <div className="bg-[#1A1A1A] border border-[#3D0707] p-6 sm:p-10 lg:p-12 mb-10 sm:mb-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-[#0A0A0A] border border-[#5C0A0A] mb-3 sm:mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
              <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#D4AF37] uppercase">
                THE VISUAL ARCHIVE
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl text-[#F5F5F0] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-semibold mb-2 sm:mb-3">
              THE NOCTURNAL MOODBOARDS
            </h2>

            <p className="font-body text-xs sm:text-sm text-[#9A9A9A] leading-relaxed font-light">
              Seven curated visual boards exploring old money tailoring, London charity shop codes, vamp beauty formulas, and dark romantic interiors.
            </p>
          </div>

          {/* Prominent Editorial CTA Button */}
          <div className="shrink-0">
            <a
              href={VERIFIED_URLS.pinterest}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-6 sm:px-8 py-3.5 sm:py-4 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase border border-[#5C0A0A] transition-all duration-300 shadow-xl group cursor-pointer"
            >
              <span>FOLLOW ON PINTEREST</span>
              <ArrowUpRight className="w-4 h-4 ml-2.5 text-[#D4AF37] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* The 7 Official Pinterest Boards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {OFFICIAL_PINTEREST_BOARDS.map((board, idx) => (
            <a
              key={board.id}
              href={VERIFIED_URLS.pinterest}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-[#1A1A1A] border border-[#1A1A1A] hover:border-[#5C0A0A] transition-all duration-300 p-5 flex flex-col justify-between overflow-hidden cursor-pointer"
            >
              <div>
                {/* Board Cover */}
                <div className="relative h-44 overflow-hidden mb-4 bg-[#0A0A0A]">
                  <img
                    src={board.coverImage}
                    alt={board.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-transparent to-transparent"></div>
                  
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0A0A0A]/90 border border-[#1A1A1A] font-mono text-[9px] text-[#D4AF37] uppercase tracking-widest">
                    BOARD 0{idx + 1}
                  </div>
                </div>

                <h3 className="font-display text-sm text-[#F5F5F0] group-hover:text-[#D4AF37] transition-colors uppercase tracking-wider mb-2 leading-snug">
                  {board.title}
                </h3>

                <p className="font-body text-xs text-[#9A9A9A] line-clamp-2 leading-relaxed">
                  {board.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#0A0A0A] flex items-center justify-between text-[10px] font-mono text-[#9A9A9A]">
                <span>PINTEREST ARCHIVE</span>
                <span className="text-[#D4AF37] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  EXPLORE →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
