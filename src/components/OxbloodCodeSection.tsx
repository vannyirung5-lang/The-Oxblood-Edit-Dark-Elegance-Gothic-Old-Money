/**
 * The Oxblood Code Master Product Section
 * Official $27 System with Verified Gumroad Link.
 * Includes interactive exploration of the exact 12 pieces and 3 rituals.
 */

import React, { useState } from 'react';
import { ArrowUpRight, Check, BookOpen, Layers, Sparkles, Sliders, ShieldCheck } from 'lucide-react';
import { VERIFIED_URLS, EXACT_TWELVE_PIECES, EXACT_THREE_RITUALS, BRAND } from '../lib/constants';
import { useMarket } from '../context/MarketContext';

export const OxbloodCodeSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'twelve_pieces' | 'three_rituals' | 'formulas'>('overview');
  const [selectedPieceId, setSelectedPieceId] = useState<string>(EXACT_TWELVE_PIECES[0].id);
  const { market } = useMarket();

  const selectedPiece = EXACT_TWELVE_PIECES.find((p) => p.id === selectedPieceId) || EXACT_TWELVE_PIECES[0];

  const codeFeatures = [
    '37-page master editorial framework and matrix',
    'The 12-piece core modular capsule system',
    '21 tested outfit formulas for day, twilight, and evening',
    '3 budget tiers: High Street, Vintage & Thrift, Luxury Investment',
    'Dual US and UK localized shopping guides & vocabulary',
    'Print-ready wardrobe matrix & ritual checklists',
  ];

  return (
    <section id="oxblood-code" className="py-16 sm:py-24 bg-[#1A1A1A]/40 border-b border-[#1A1A1A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Top Eyebrow */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-[#1A1A1A] border border-[#5C0A0A] mb-3 sm:mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#D4AF37] uppercase">
              THE MASTER CAPSULE SYSTEM
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-[#F5F5F0] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-semibold mb-3 sm:mb-4">
            THE OXBLOOD CODE
          </h2>

          <div className="font-headline italic text-lg sm:text-2xl text-[#9A9A9A] mb-4 sm:mb-6">
            Twelve pieces. Twenty-one formulas. One unmistakable signature.
          </div>

          <p className="font-body text-xs sm:text-base text-[#F5F5F0]/80 leading-relaxed font-light">
            When you can't name the formula, it isn't a look — it's an accident with accessories. 
            The Oxblood Code is a 37-page master blueprint designed to build a complete dark elegance wardrobe without costume gothic.
          </p>
        </div>

        {/* Interactive Navigation Tabs */}
        <div className="border-b border-[#1A1A1A] mb-8 sm:mb-12 overflow-x-auto scrollbar-none">
          <div className="flex justify-start sm:justify-center space-x-2 sm:space-x-8 px-1 pb-2 sm:pb-0 min-w-max">
            {[
              { id: 'overview', label: 'THE SYSTEM ($27)' },
              { id: 'twelve_pieces', label: 'THE 12 PIECES' },
              { id: 'three_rituals', label: 'THE 3 RITUALS' },
              { id: 'formulas', label: '21 FORMULAS' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`min-h-[44px] py-2.5 sm:py-3 px-3 sm:px-4 text-[11px] sm:text-xs font-mono tracking-[0.18em] sm:tracking-[0.2em] uppercase transition-all relative whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'text-[#D4AF37] font-semibold'
                    : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#5C0A0A]"></span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: OVERVIEW & BUY BOX */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            {/* Left: Product Editorial Art */}
            <div className="lg:col-span-6 relative">
              <div className="relative border border-[#3D0707] bg-[#1A1A1A] p-2.5 sm:p-4 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80"
                  alt="The Oxblood Code Dossier Editorial Cover"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-72 sm:h-[400px] lg:h-[460px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent"></div>
                
                {/* Dossier Badge */}
                <div className="absolute bottom-4 sm:bottom-8 left-4 sm:left-8 right-4 sm:right-8 p-4 sm:p-6 bg-[#0A0A0A]/90 backdrop-blur-md border border-[#5C0A0A]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
                    <div>
                      <div className="font-display text-base sm:text-lg tracking-widest text-[#F5F5F0] uppercase">
                        THE OXBLOOD CODE
                      </div>
                      <div className="font-mono text-[9px] sm:text-[10px] text-[#9A9A9A] tracking-wider uppercase mt-0.5 sm:mt-1">
                        37 Pages · Digital PDF + Print Tools
                      </div>
                    </div>
                    <div className="text-left sm:text-right flex items-baseline sm:block gap-2">
                      <div className="font-display text-xl sm:text-2xl font-bold text-[#D4AF37]">$27</div>
                      <div className="font-mono text-[8px] sm:text-[9px] text-[#9A9A9A] uppercase tracking-widest">Instant Access</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Specifications & Gumroad CTA */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-6">
              <div className="font-mono text-xs tracking-[0.25em] text-[#5C0A0A] uppercase font-semibold">
                SYSTEM SPECIFICATIONS
              </div>

              <h3 className="font-display text-xl sm:text-3xl text-[#F5F5F0] tracking-wide">
                A definitive architecture for dressing in shadows.
              </h3>

              <p className="font-body text-xs sm:text-sm text-[#9A9A9A] leading-relaxed">
                Engineered for women aged 18–35 in the United States and United Kingdom. Contains everything required to build a permanent, modular nocturnal wardrobe without high-street waste or costume exaggeration.
              </p>

              <div className="space-y-2.5 sm:space-y-3 pt-1 sm:pt-2">
                {codeFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#F5F5F0]/90">
                    <div className="w-4 h-4 rounded-none bg-[#3D0707] text-[#D4AF37] flex items-center justify-center mt-0.5 shrink-0 border border-[#5C0A0A]">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* Price & Primary CTA */}
              <div className="pt-4 sm:pt-6 border-t border-[#1A1A1A] space-y-3 sm:space-y-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-2xl sm:text-4xl font-bold text-[#F5F5F0]">$27</span>
                  <span className="font-mono text-[11px] sm:text-xs text-[#9A9A9A] uppercase tracking-wider">
                    One-time payment · Instant PDF download
                  </span>
                </div>

                <a
                  href={VERIFIED_URLS.oxbloodCodeProduct}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-8 sm:px-10 py-4 bg-[#5C0A0A] hover:bg-[#3D0707] active:scale-[0.99] text-[#F5F5F0] text-xs font-semibold tracking-[0.2em] sm:tracking-[0.25em] uppercase border border-[#5C0A0A] transition-all duration-300 shadow-xl group cursor-pointer"
                >
                  <span>EXPLORE THE OXBLOOD CODE</span>
                  <ArrowUpRight className="w-4 h-4 ml-2.5 text-[#D4AF37] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono text-[#9A9A9A]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Secure checkout via Gumroad · Verified link</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: THE EXACT 12 PIECES */}
        {activeTab === 'twelve_pieces' && (
          <div className="space-y-6 sm:space-y-8 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
              <div className="font-mono text-[11px] sm:text-xs text-[#9A9A9A] tracking-widest uppercase mb-1 sm:mb-2">
                EXACT FOUNDATIONAL ROSTER
              </div>
              <h3 className="font-display text-lg sm:text-2xl text-[#F5F5F0] tracking-wider uppercase">
                The Exact Twelve Pieces
              </h3>
              <p className="font-body text-xs text-[#9A9A9A] mt-1 sm:mt-2">
                Do not rename. Do not substitute with acrylic. The 12 deliberate artifacts of the system.
              </p>
            </div>

            {/* 12 Pieces Interactive Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
              {EXACT_TWELVE_PIECES.map((piece, index) => (
                <button
                  key={piece.id}
                  onClick={() => setSelectedPieceId(piece.id)}
                  className={`min-h-[64px] p-3 sm:p-4 text-left border transition-all duration-300 relative group cursor-pointer ${
                    selectedPieceId === piece.id
                      ? 'border-[#D4AF37] bg-[#1A1A1A]'
                      : 'border-[#1A1A1A] bg-[#0A0A0A] hover:border-[#5C0A0A]'
                  }`}
                >
                  <div className="font-mono text-[9px] sm:text-[10px] text-[#9A9A9A] mb-0.5 sm:mb-1">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                  <div className="font-display text-xs sm:text-sm text-[#F5F5F0] uppercase tracking-wider group-hover:text-[#D4AF37] transition-colors line-clamp-1">
                    {piece.name}
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-mono text-[#9A9A9A]/70 truncate mt-0.5">
                    {piece.role}
                  </div>
                  {selectedPieceId === piece.id && (
                    <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></div>
                  )}
                </button>
              ))}
            </div>

            {/* Selected Piece Deep Dive Showcase */}
            <div className="mt-6 sm:mt-8 p-5 sm:p-8 bg-[#1A1A1A] border border-[#3D0707] flex flex-col md:grid md:grid-cols-12 gap-6 sm:gap-8 items-center">
              <div className="w-full md:col-span-5 h-56 sm:h-72 md:h-80 overflow-hidden relative border border-[#0A0A0A]">
                <img
                  src={selectedPiece.image}
                  alt={selectedPiece.displayName}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent"></div>
              </div>

              <div className="w-full md:col-span-7 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <span className="font-mono text-[11px] sm:text-xs text-[#D4AF37] uppercase tracking-widest">
                    PIECE #{EXACT_TWELVE_PIECES.findIndex((p) => p.id === selectedPiece.id) + 1}
                  </span>
                  <span className="text-[#3D0707]">•</span>
                  <span className="font-mono text-[11px] sm:text-xs text-[#9A9A9A] uppercase tracking-wider">
                    {selectedPiece.role}
                  </span>
                </div>

                <h4 className="font-display text-xl sm:text-3xl text-[#F5F5F0] tracking-wide uppercase">
                  {selectedPiece.displayName} ({selectedPiece.name})
                </h4>

                <p className="font-body text-xs sm:text-sm text-[#F5F5F0]/90 leading-relaxed">
                  {selectedPiece.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-3 sm:pt-4 border-t border-[#0A0A0A] text-xs">
                  <div>
                    <span className="font-mono text-[#9A9A9A] uppercase block text-[10px] tracking-wider">
                      Ideal Composition
                    </span>
                    <span className="font-body text-[#F5F5F0] font-medium">{selectedPiece.fabric}</span>
                  </div>
                  <div>
                    <span className="font-mono text-[#9A9A9A] uppercase block text-[10px] tracking-wider">
                      System Placement
                    </span>
                    <span className="font-body text-[#F5F5F0] font-medium">{selectedPiece.role}</span>
                  </div>
                </div>

                <div className="pt-3 sm:pt-4">
                  <a
                    href={VERIFIED_URLS.oxbloodCodeProduct}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-2 text-xs font-mono text-[#D4AF37] hover:text-[#F5F5F0] uppercase tracking-widest transition-colors"
                  >
                    <span>View all 21 formulas for this piece in The Oxblood Code</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: THE EXACT 3 RITUALS */}
        {activeTab === 'three_rituals' && (
          <div className="space-y-6 sm:space-y-8 animate-fadeIn">
            <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8">
              <div className="font-mono text-[11px] sm:text-xs text-[#9A9A9A] tracking-widest uppercase mb-1 sm:mb-2">
                WARDROBE DISCIPLINE
              </div>
              <h3 className="font-display text-lg sm:text-2xl text-[#F5F5F0] tracking-wider uppercase">
                The Exact Three Rituals
              </h3>
              <p className="font-body text-xs text-[#9A9A9A] mt-1 sm:mt-2">
                A luxury wardrobe is maintained by ritual, not replaced by impulse.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {EXACT_THREE_RITUALS.map((ritual, idx) => (
                <div
                  key={ritual.id}
                  className="p-6 sm:p-8 bg-[#1A1A1A] border border-[#1A1A1A] hover:border-[#5C0A0A] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <span className="font-mono text-xs text-[#D4AF37] tracking-widest uppercase">
                        RITUAL 0{idx + 1}
                      </span>
                      <span className="font-mono text-[10px] text-[#9A9A9A] bg-[#0A0A0A] px-2 py-0.5 border border-[#1A1A1A]">
                        {ritual.frequency}
                      </span>
                    </div>

                    <h4 className="font-display text-lg sm:text-xl text-[#F5F5F0] uppercase tracking-wider mb-2">
                      {ritual.name}
                    </h4>

                    <div className="font-headline italic text-xs text-[#9A9A9A] mb-3 sm:mb-4">
                      {ritual.tagline}
                    </div>

                    <p className="font-body text-xs text-[#F5F5F0]/80 leading-relaxed mb-4 sm:mb-6">
                      {ritual.description}
                    </p>
                  </div>

                  <div className="pt-3 sm:pt-4 border-t border-[#0A0A0A]">
                    <p className="font-headline italic text-xs text-[#D4AF37]/90">
                      "{ritual.quote}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: 21 FORMULAS ARCHITECTURE */}
        {activeTab === 'formulas' && (
          <div className="bg-[#1A1A1A] border border-[#3D0707] p-5 sm:p-8 lg:p-10 space-y-5 sm:space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#0A0A0A] pb-4 sm:pb-6">
              <div>
                <div className="font-mono text-[10px] sm:text-xs text-[#D4AF37] tracking-widest uppercase">
                  THE MATRIX OF TWENTY-ONE
                </div>
                <h3 className="font-display text-xl sm:text-2xl text-[#F5F5F0] uppercase tracking-wider mt-1">
                  21 Outfit Formulas: Day, Twilight, Black Tie
                </h3>
              </div>
              <a
                href={VERIFIED_URLS.oxbloodCodeProduct}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 sm:px-6 py-3 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono tracking-widest uppercase border border-[#5C0A0A] inline-flex items-center justify-center gap-2 self-stretch sm:self-auto"
              >
                <span>GET FULL MATRIX ($27)</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 text-xs">
              <div className="p-4 sm:p-5 bg-[#0A0A0A] border border-[#1A1A1A]">
                <div className="font-mono text-[#D4AF37] uppercase tracking-widest mb-2 font-semibold text-[11px] sm:text-xs">
                  DAYLIGHT FORMULAS (01–07)
                </div>
                <p className="text-[#9A9A9A] mb-3 text-xs">Structured, severe, daytime authority.</p>
                <ul className="space-y-2 text-[#F5F5F0]/90 font-mono text-[10px] sm:text-[11px]">
                  <li>• Formula 01: Maxi wool trench + ribbed knit + riding boots</li>
                  <li>• Formula 03: Velvet blazer + lace collar + high-waist wool trousers</li>
                  <li>• Formula 05: Silk slip + oversized cashmere sweater + signet</li>
                </ul>
              </div>

              <div className="p-4 sm:p-5 bg-[#0A0A0A] border border-[#1A1A1A]">
                <div className="font-mono text-[#D4AF37] uppercase tracking-widest mb-2 font-semibold text-[11px] sm:text-xs">
                  TWILIGHT FORMULAS (08–14)
                </div>
                <p className="text-[#9A9A9A] mb-3 text-xs">Candlelit dinners, private galleries, rain evenings.</p>
                <ul className="space-y-2 text-[#F5F5F0]/90 font-mono text-[10px] sm:text-[11px]">
                  <li>• Formula 09: Bias silk slip + velvet blazer + sheer tights</li>
                  <li>• Formula 11: Chantilly lace top + signet ring + kidskin gloves</li>
                  <li>• Formula 13: Heavy wool coat + baroque pearls + clutch</li>
                </ul>
              </div>

              <div className="p-4 sm:p-5 bg-[#0A0A0A] border border-[#1A1A1A]">
                <div className="font-mono text-[#D4AF37] uppercase tracking-widest mb-2 font-semibold text-[11px] sm:text-xs">
                  BLACK TIE & MIDNIGHT (15–21)
                </div>
                <p className="text-[#9A9A9A] mb-3 text-xs">Formal nocturnal elegance with zero compromise.</p>
                <ul className="space-y-2 text-[#F5F5F0]/90 font-mono text-[10px] sm:text-[11px]">
                  <li>• Formula 16: Floor-length velvet + garnet brooch + gloves</li>
                  <li>• Formula 19: Draped silk gown + back-seam stockings + signet</li>
                  <li>• Formula 21: The Obsidian Signature (All 12 items in concert)</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
