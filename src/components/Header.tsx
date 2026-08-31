/**
 * Header & Navigation Component
 * Wordmark in Cinzel, letter-spaced, luxury aesthetic, mobile-first drawer.
 */

import React, { useState } from 'react';
import { Menu, X, Globe, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarket } from '../context/MarketContext';
import { VERIFIED_URLS, BRAND } from '../lib/constants';

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  onOpenStarterKitModal: () => void;
  activeSection?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigate,
  onOpenStarterKitModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [marketDropdownOpen, setMarketDropdownOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const { market, setMarket } = useMarket();

  const navItems = [
    { label: 'THE EDIT', id: 'the-edit' },
    { label: 'FASHION', id: 'category-fashion' },
    { label: 'BEAUTY', id: 'category-beauty' },
    { label: 'INTERIORS', id: 'category-interiors' },
    { label: 'THRIFT', id: 'category-thrift' },
    { label: 'JOURNAL', id: 'journal' },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#1A1A1A] transition-colors duration-300">
      {/* Top micro announcement bar */}
      <div className="bg-[#1A1A1A] text-[#9A9A9A] text-[10px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.25em] py-1.5 px-3 sm:px-4 text-center uppercase border-b border-[#0A0A0A] flex items-center justify-between">
        <span className="hidden md:inline font-mono text-[10px] text-[#5C0A0A]">MMXXVI EDITION</span>
        <span className="mx-auto text-[#F5F5F0]/80 truncate">DRESS LIKE A SECRET. · THE NOCTURNAL CAPSULE SYSTEM</span>
        <div className="hidden sm:flex items-center gap-3">
          <a
            href={VERIFIED_URLS.pinterest}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D4AF37] transition-colors text-[10px] py-1 px-1.5"
          >
            PINTEREST
          </a>
          <span className="text-[#3D0707]">•</span>
          <a
            href={VERIFIED_URLS.oxbloodCodeProduct}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D4AF37] transition-colors text-[10px] text-[#D4AF37] py-1 px-1.5"
          >
            THE OXBLOOD CODE ($27)
          </a>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-[#F5F5F0] hover:text-[#D4AF37] active:scale-95 transition-all cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Brand Wordmark */}
        <div className="flex items-center">
          <button
            onClick={() => handleNavClick('hero')}
            className="text-left group cursor-pointer py-1"
          >
            <span className="font-display text-base sm:text-2xl tracking-[0.16em] sm:tracking-[0.25em] font-semibold text-[#F5F5F0] group-hover:text-[#D4AF37] transition-colors uppercase block">
              {BRAND.name}
            </span>
            <span className="font-mono text-[8px] sm:text-[9px] tracking-[0.2em] sm:tracking-[0.3em] text-[#9A9A9A] uppercase block -mt-0.5">
              LONDON · NEW YORK · {BRAND.year}
            </span>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="text-xs tracking-[0.2em] uppercase font-medium text-[#9A9A9A] hover:text-[#F5F5F0] transition-colors relative py-2 group cursor-pointer"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#5C0A0A] group-hover:w-full transition-all duration-300"></span>
            </button>
          ))}
        </nav>

        {/* Right Actions: Market Switcher, CTA, Admin Login */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Market Selector */}
          <div className="relative">
            <button
              onClick={() => setMarketDropdownOpen(!marketDropdownOpen)}
              className="min-h-[44px] flex items-center gap-1.5 text-xs text-[#9A9A9A] hover:text-[#F5F5F0] border border-[#1A1A1A] hover:border-[#5C0A0A] px-2.5 sm:px-3 py-1.5 rounded-none transition-all duration-200 cursor-pointer"
              title="Select Market Edition (US / UK / Global)"
              aria-label="Select Market Edition"
            >
              <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="font-mono text-[11px] font-medium tracking-wider">{market}</span>
            </button>

            {marketDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-48 bg-[#1A1A1A] border border-[#3D0707] shadow-2xl py-2 z-50 animate-fadeIn"
                onMouseLeave={() => setMarketDropdownOpen(false)}
              >
                <div className="px-3 py-1 text-[10px] tracking-widest text-[#9A9A9A] uppercase font-mono border-b border-[#0A0A0A]">
                  Market Edition
                </div>
                <button
                  onClick={() => {
                    setMarket('Both');
                    setMarketDropdownOpen(false);
                  }}
                  className={`w-full min-h-[44px] text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#0A0A0A] cursor-pointer ${
                    market === 'Both' ? 'text-[#D4AF37] font-semibold' : 'text-[#F5F5F0]'
                  }`}
                >
                  <span>Global (US + UK)</span>
                  {market === 'Both' && <span className="text-[10px] text-[#5C0A0A]">●</span>}
                </button>
                <button
                  onClick={() => {
                    setMarket('US');
                    setMarketDropdownOpen(false);
                  }}
                  className={`w-full min-h-[44px] text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#0A0A0A] cursor-pointer ${
                    market === 'US' ? 'text-[#D4AF37] font-semibold' : 'text-[#F5F5F0]'
                  }`}
                >
                  <span>United States (US)</span>
                  {market === 'US' && <span className="text-[10px] text-[#5C0A0A]">●</span>}
                </button>
                <button
                  onClick={() => {
                    setMarket('UK');
                    setMarketDropdownOpen(false);
                  }}
                  className={`w-full min-h-[44px] text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#0A0A0A] cursor-pointer ${
                    market === 'UK' ? 'text-[#D4AF37] font-semibold' : 'text-[#F5F5F0]'
                  }`}
                >
                  <span>United Kingdom (UK)</span>
                  {market === 'UK' && <span className="text-[10px] text-[#5C0A0A]">●</span>}
                </button>
              </div>
            )}
          </div>

          {/* The Code CTA Button */}
          <button
            onClick={() => handleNavClick('oxblood-code')}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center px-3 py-1.5 text-[11px] font-mono tracking-wider uppercase bg-[#1A1A1A] hover:bg-[#2A2A2A] text-[#D4AF37] border border-[#5C0A0A] transition-all duration-200 cursor-pointer gap-1.5"
            title="The Oxblood Code"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#5C0A0A] animate-pulse"></span>
            <span>THE CODE</span>
          </button>

          {/* Starter Kit CTA Button */}
          <button
            onClick={onOpenStarterKitModal}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center px-4 py-2 text-xs tracking-[0.18em] uppercase font-medium bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] border border-[#5C0A0A] transition-all duration-300 shadow-sm cursor-pointer"
          >
            GET THE STARTER KIT
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0A0A0A] border-b border-[#3D0707] px-5 py-6 space-y-6 animate-fadeIn max-h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="space-y-2">
            <div className="text-[10px] tracking-[0.3em] font-mono text-[#9A9A9A] uppercase border-b border-[#1A1A1A] pb-2">
              Editorial Index
            </div>
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className="flex items-center w-full min-h-[44px] text-left font-display text-base sm:text-lg tracking-[0.2em] text-[#F5F5F0] hover:text-[#D4AF37] active:text-[#D4AF37] transition-colors py-2 border-b border-[#1A1A1A]/40 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pt-2 space-y-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenStarterKitModal();
              }}
              className="w-full min-h-[48px] py-3 text-xs tracking-[0.2em] uppercase font-medium bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-center flex items-center justify-center transition-colors cursor-pointer"
            >
              GET THE FREE STARTER KIT
            </button>

            <a
              href={VERIFIED_URLS.oxbloodCodeProduct}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] py-3 text-xs tracking-[0.2em] uppercase font-medium border border-[#D4AF37] text-[#D4AF37] hover:bg-[#1A1A1A] text-center flex items-center justify-center gap-2 transition-colors"
            >
              EXPLORE THE OXBLOOD CODE ($27)
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <div className="flex items-center justify-between pt-3 text-xs text-[#9A9A9A]">
              <span className="font-mono text-[11px]">Market Edition:</span>
              <div className="flex gap-1.5">
                {(['US', 'UK', 'Both'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMarket(m)}
                    className={`min-h-[38px] px-3 py-1.5 text-[11px] border font-mono cursor-pointer ${
                      market === m
                        ? 'border-[#D4AF37] text-[#D4AF37] bg-[#1A1A1A]'
                        : 'border-[#1A1A1A] text-[#9A9A9A]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {user && (
              <div className="pt-3 text-center border-t border-[#1A1A1A]">
                <div className="flex items-center justify-between text-xs text-[#9A9A9A]">
                  <span className="truncate max-w-[200px] font-mono text-[11px]">{user.email}</span>
                  <button onClick={signOut} className="min-h-[44px] text-[#5C0A0A] hover:underline px-2 py-1 cursor-pointer font-mono">
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
