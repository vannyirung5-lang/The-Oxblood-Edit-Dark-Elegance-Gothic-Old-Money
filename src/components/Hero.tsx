/**
 * Hero Section
 * Chiaroscuro 16:9 cinematic composition.
 * Supports both Cloud Storage / External Image Hero & High-Performance Video Hero.
 * Subject positioned on the right, dark negative space on the left.
 * Full accessibility & prefers-reduced-motion fallback support.
 */

import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { BRAND } from '../lib/constants';
import { HomepageSection, MediaItem } from '../types';

interface HeroProps {
  heroSection?: HomepageSection;
  mediaList?: MediaItem[];
  onOpenStarterKitModal: () => void;
  onExploreEdit: () => void;
}

const DEFAULT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=2000&q=85';

export const Hero: React.FC<HeroProps> = ({
  heroSection,
  mediaList = [],
  onOpenStarterKitModal,
  onExploreEdit,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Monitor prefers-reduced-motion media query
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    } else {
      mediaQuery.addListener(handler);
      return () => mediaQuery.removeListener(handler);
    }
  }, []);

  // Resolve active hero media asset
  let activeMedia: MediaItem | undefined;
  if (heroSection?.activeMediaId && mediaList.length > 0) {
    activeMedia = mediaList.find((m) => m.id === heroSection.activeMediaId);
  }

  if (!activeMedia && mediaList.length > 0) {
    activeMedia = mediaList.find(
      (m) => m.category?.toUpperCase() === 'HERO' && m.isActive !== false
    );
  }

  // Determine media URL, type, and poster
  const isVideoFromMedia = activeMedia?.mediaType === 'video' || (activeMedia?.url && activeMedia.url.match(/\.(mp4|webm)($|\?)/i) !== null);
  const isVideoFromSection = heroSection?.mediaType === 'video' || (heroSection?.videoUrl && heroSection.videoUrl.length > 0);
  const isVideo = isVideoFromMedia || isVideoFromSection;

  const videoUrl = activeMedia?.mediaType === 'video' ? activeMedia.url : (heroSection?.videoUrl || activeMedia?.url || '');
  const posterUrl = activeMedia?.posterUrl || heroSection?.posterImage || heroSection?.image || DEFAULT_HERO_IMAGE;
  const imageUrl = activeMedia?.url || heroSection?.image || DEFAULT_HERO_IMAGE;
  const altText = activeMedia?.altText || 'Dark elegance editorial portrait with dark curls, deep oxblood lips, and lace choker';
  const mimeType = activeMedia?.mimeType || (videoUrl.endsWith('.webm') ? 'video/webm' : 'video/mp4');

  return (
    <section id="hero" className="relative min-h-[90vh] flex items-center bg-[#0A0A0A] overflow-hidden border-b border-[#1A1A1A]">
      {/* Background 16:9 Editorial Image or Video Layer with Subject on Right */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {isVideo && videoUrl ? (
          prefersReducedMotion ? (
            /* Reduced Motion Fallback: Show static poster image */
            <img
              src={posterUrl}
              alt={altText}
              className="w-full h-full object-cover object-right opacity-45 sm:opacity-60 scale-[1.02] transform transition-transform duration-1000 ease-out"
            />
          ) : (
            /* High Performance Video Hero */
            <video
              key={videoUrl}
              muted
              playsInline
              loop
              autoPlay
              poster={posterUrl}
              preload="metadata"
              className="w-full h-full object-cover object-right opacity-45 sm:opacity-60 scale-[1.02] transform transition-transform duration-1000 ease-out"
            >
              <source src={videoUrl} type={mimeType} />
              {/* Fallback image inside video element */}
              <img
                src={posterUrl}
                alt={altText}
                className="w-full h-full object-cover object-right"
              />
            </video>
          )
        ) : (
          /* Editorial Still Image Hero */
          <img
            src={imageUrl}
            alt={altText}
            className="w-full h-full object-cover object-right opacity-45 sm:opacity-60 scale-[1.02] transform transition-transform duration-1000 ease-out"
          />
        )}

        {/* Chiaroscuro Gradient overlay: Deep shadow & negative space on the left */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/85 to-transparent sm:w-3/4"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/40"></div>
        {/* Subtle oxblood vignette tint */}
        <div className="absolute inset-0 bg-radial from-transparent via-[#0A0A0A]/30 to-[#3D0707]/20 pointer-events-none"></div>
      </div>

      {/* Film grain overlay */}
      <div className="grain-overlay absolute inset-0 z-10 pointer-events-none"></div>

      {/* Content Container */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 w-full">
        <div className="max-w-2xl">
          {/* Subdued Editorial Marker */}
          <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-[#1A1A1A]/80 border border-[#3D0707] mb-4 sm:mb-6 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5C0A0A]"></span>
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] sm:tracking-[0.25em] text-[#9A9A9A] uppercase">
              {heroSection?.subtitle || 'NOCTURNAL EDITORIAL · MMXXVI'}
            </span>
          </div>

          {/* Primary Wordmark & Signature */}
          <h1 className="font-display text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-[0.14em] sm:tracking-[0.18em] text-[#F5F5F0] leading-[1.15] sm:leading-tight mb-3 sm:mb-4 uppercase break-words">
            {heroSection?.title || BRAND.name}
          </h1>

          <div className="font-headline text-xl sm:text-2xl md:text-3xl lg:text-4xl text-[#F5F5F0] italic font-normal tracking-wide mb-4 sm:mb-6 leading-snug">
            {BRAND.signature}
          </div>

          {/* Body Lead Statement */}
          <p className="font-body text-sm sm:text-base md:text-lg text-[#F5F5F0]/90 leading-relaxed max-w-xl mb-8 sm:mb-10 font-light">
            {heroSection?.description || BRAND.tagline}
          </p>

          {/* CTA Group */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
            <button
              onClick={onOpenStarterKitModal}
              className="w-full sm:w-auto min-h-[48px] px-6 sm:px-8 py-3.5 sm:py-4 bg-[#5C0A0A] hover:bg-[#3D0707] active:scale-[0.99] text-[#F5F5F0] font-medium text-xs tracking-[0.18em] sm:tracking-[0.22em] uppercase border border-[#5C0A0A] transition-all duration-300 flex items-center justify-center gap-2.5 sm:gap-3 shadow-xl group cursor-pointer"
            >
              <span className="whitespace-nowrap">{heroSection?.ctaText || 'GET FREE STARTER KIT'}</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37] group-hover:translate-x-1 transition-transform shrink-0" />
            </button>

            <button
              onClick={onExploreEdit}
              className="w-full sm:w-auto min-h-[48px] px-6 sm:px-8 py-3.5 sm:py-4 bg-[#1A1A1A]/90 hover:bg-[#0A0A0A] active:scale-[0.99] text-[#F5F5F0] font-medium text-xs tracking-[0.18em] sm:tracking-[0.22em] uppercase border border-[#3D0707] hover:border-[#D4AF37]/50 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="whitespace-nowrap">{heroSection?.secondaryCtaText || 'EXPLORE THE EDIT'}</span>
              <ArrowDown className="w-3.5 h-3.5 text-[#9A9A9A] shrink-0" />
            </button>
          </div>

          {/* Micro Value Proposition Bar */}
          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-[#1A1A1A] grid grid-cols-3 gap-2 sm:gap-4 text-left">
            <div>
              <div className="font-display text-xs sm:text-sm md:text-base text-[#F5F5F0] tracking-wider">12 PIECES</div>
              <div className="font-mono text-[8px] sm:text-[10px] text-[#9A9A9A] tracking-wider sm:tracking-widest uppercase mt-0.5">The Core Matrix</div>
            </div>
            <div>
              <div className="font-display text-xs sm:text-sm md:text-base text-[#F5F5F0] tracking-wider">21 FORMULAS</div>
              <div className="font-mono text-[8px] sm:text-[10px] text-[#9A9A9A] tracking-wider sm:tracking-widest uppercase mt-0.5">Day to Black Tie</div>
            </div>
            <div>
              <div className="font-display text-xs sm:text-sm md:text-base text-[#D4AF37] tracking-wider">US · UK</div>
              <div className="font-mono text-[8px] sm:text-[10px] text-[#9A9A9A] tracking-wider sm:tracking-widest uppercase mt-0.5">Dual Localized</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
