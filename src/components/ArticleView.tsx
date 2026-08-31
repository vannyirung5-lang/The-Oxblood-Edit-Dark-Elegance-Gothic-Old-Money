/**
 * Article View Component
 * Dedicated full editorial reading layout with Article Schema, BreadcrumbList,
 * semantic heading hierarchy, market localization, and accessible internal links.
 */

import React from 'react';
import { ArrowLeft, Calendar, Clock, Share2, Globe, ChevronRight, Check } from 'lucide-react';
import { Article } from '../types';
import { VERIFIED_URLS } from '../lib/constants';
import { useMarket } from '../context/MarketContext';
import { localizeContent, MARKET_SPECS } from '../lib/localization';

interface ArticleViewProps {
  article: Article;
  onBack: () => void;
  onSelectArticle: (article: Article) => void;
  allArticles: Article[];
}

export const ArticleView: React.FC<ArticleViewProps> = ({
  article,
  onBack,
  onSelectArticle,
  allArticles,
}) => {
  const { market, setMarket } = useMarket();

  // Related articles in same category or market
  const relatedArticles = allArticles
    .filter((a) => a.id !== article.id && (a.category === article.category || a.market === article.market))
    .slice(0, 2);

  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(market === 'UK' ? 'en-GB' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  // Localized article excerpt and body
  const localizedExcerpt = localizeContent(article.excerpt, market);
  const localizedBody = localizeContent(article.body, market);

  return (
    <article className="min-h-screen bg-[#0A0A0A] text-[#F5F5F0] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-3xl mx-auto">
        {/* Semantic Breadcrumbs Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 sm:mb-8 overflow-x-auto scrollbar-none pb-1">
          <ol className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] text-[#9A9A9A] tracking-wider uppercase whitespace-nowrap">
            <li>
              <button
                onClick={onBack}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer py-1"
              >
                HOME
              </button>
            </li>
            <li aria-hidden="true" className="text-[#5C0A0A]">
              <ChevronRight className="w-3 h-3" />
            </li>
            <li>
              <button
                onClick={onBack}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer py-1"
              >
                THE JOURNAL
              </button>
            </li>
            <li aria-hidden="true" className="text-[#5C0A0A]">
              <ChevronRight className="w-3 h-3" />
            </li>
            <li>
              <span className="text-[#D4AF37] py-1">{article.category}</span>
            </li>
            <li aria-hidden="true" className="text-[#5C0A0A] hidden sm:inline-flex">
              <ChevronRight className="w-3 h-3" />
            </li>
            <li className="text-[#F5F5F0]/60 truncate max-w-[200px] sm:max-w-xs hidden sm:inline-block" aria-current="page">
              {article.title}
            </li>
          </ol>
        </nav>

        {/* Back navigation button */}
        <button
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 text-xs font-mono tracking-widest text-[#9A9A9A] hover:text-[#D4AF37] active:text-[#F5F5F0] uppercase mb-6 sm:mb-8 transition-colors cursor-pointer"
          aria-label="Return to the journal archive"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO THE JOURNAL</span>
        </button>

        {/* Article Category & Market Meta Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <span className="px-2.5 sm:px-3 py-1 bg-[#1A1A1A] border border-[#5C0A0A] font-mono text-[9px] sm:text-[10px] tracking-widest text-[#D4AF37] uppercase">
              {article.category}
            </span>
            <span className="font-mono text-[11px] sm:text-xs text-[#9A9A9A] flex items-center gap-1.5">
              <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#5C0A0A]" />
              <span>
                {article.market === 'Both' ? 'Dual Edition (US + UK)' : `${article.market} Edition`}
              </span>
            </span>
          </div>

          {/* Market Terminology Switcher for Reader */}
          <div className="flex items-center gap-1 bg-[#1A1A1A] border border-[#1A1A1A] p-1 font-mono text-[10px] self-start sm:self-auto">
            <span className="text-[#9A9A9A] px-1.5 uppercase tracking-widest text-[9px] sm:text-[10px]">EDITION:</span>
            <button
              onClick={() => setMarket('US')}
              className={`min-h-[28px] px-2 py-1 uppercase transition-colors cursor-pointer text-[10px] ${
                market === 'US' ? 'bg-[#5C0A0A] text-[#F5F5F0]' : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
              }`}
              title="Read in US English vocabulary (fall, sweater, pants, jewelry)"
            >
              🇺🇸 US
            </button>
            <button
              onClick={() => setMarket('UK')}
              className={`min-h-[28px] px-2 py-1 uppercase transition-colors cursor-pointer text-[10px] ${
                market === 'UK' ? 'bg-[#5C0A0A] text-[#F5F5F0]' : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
              }`}
              title="Read in UK English vocabulary (autumn, jumper, trousers, jewellery)"
            >
              🇬🇧 UK
            </button>
            <button
              onClick={() => setMarket('Both')}
              className={`min-h-[28px] px-2 py-1 uppercase transition-colors cursor-pointer text-[10px] ${
                market === 'Both' ? 'bg-[#5C0A0A] text-[#F5F5F0]' : 'text-[#9A9A9A] hover:text-[#F5F5F0]'
              }`}
              title="Author's original global transcript"
            >
              GLOBAL
            </button>
          </div>
        </div>

        {/* Primary Semantic H1 */}
        <h1 className="font-headline text-2xl sm:text-4xl lg:text-5xl text-[#F5F5F0] leading-tight mb-4 sm:mb-6 font-normal">
          {article.title}
        </h1>

        {/* Article Excerpt */}
        <p className="font-body text-sm sm:text-lg text-[#9A9A9A] leading-relaxed italic border-l-2 border-[#5C0A0A] pl-3.5 sm:pl-4 mb-6 sm:mb-8">
          {localizedExcerpt}
        </p>

        {/* Metadata Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 sm:py-4 border-y border-[#1A1A1A] text-xs font-mono text-[#9A9A9A] mb-8 sm:mb-10">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#5C0A0A]" />
              <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#5C0A0A]" />
              <span>{article.readTime}</span>
            </span>
            <span>•</span>
            <span>By {article.author}</span>
          </div>

          <a
            href={VERIFIED_URLS.pinterest}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] inline-flex items-center gap-1.5 text-[#D4AF37] hover:underline"
            aria-label="Save this article inspiration to Pinterest"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>SAVE TO PINTEREST</span>
          </a>
        </div>

        {/* Hero Image with SEO Alt Text */}
        <figure className="relative mb-8 sm:mb-12 border border-[#1A1A1A] overflow-hidden">
          <img
            src={article.heroImage}
            alt={article.altText || `${article.title} - The Oxblood Edit`}
            className="w-full max-h-[480px] object-cover"
            loading="lazy"
            decoding="async"
          />
          <figcaption className="p-2.5 sm:p-3 bg-[#0A0A0A] border-t border-[#1A1A1A] text-[10px] sm:text-[11px] font-mono text-[#9A9A9A] text-right">
            ARCHIVE PHOTOGRAPHY · THE OXBLOOD EDIT
          </figcaption>
        </figure>

        {/* Article Body Content with Semantic Sub-Headings */}
        <div className="prose prose-invert max-w-none text-[#F5F5F0]/90 space-y-5 sm:space-y-6 font-body text-base leading-[1.7]">
          {localizedBody.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h2
                  key={idx}
                  className="font-display text-lg sm:text-2xl text-[#F5F5F0] tracking-wider uppercase pt-4 sm:pt-6 pb-2 border-b border-[#1A1A1A]"
                >
                  {paragraph.replace('### ', '')}
                </h2>
              );
            }
            if (paragraph.startsWith('1. ') || paragraph.startsWith('- ')) {
              const lines = paragraph.split('\n');
              return (
                <ul key={idx} className="space-y-2.5 sm:space-y-3 pl-3.5 sm:pl-4 border-l border-[#3D0707] my-4 text-sm sm:text-base">
                  {lines.map((line, lIdx) => (
                    <li key={lIdx} className="text-[#F5F5F0]/90">
                      {line.replace(/^[0-9]+\.\s+/, '').replace(/^-\s+/, '')}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className="leading-[1.7] font-light text-sm sm:text-base md:text-lg">
                {paragraph}
              </p>
            );
          })}
        </div>

        {/* Tags Taxonomy */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-[#1A1A1A] flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-[#9A9A9A] mr-2">TAXONOMY:</span>
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 bg-[#1A1A1A] border border-[#1A1A1A] font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* In-Article Commerce Feature: The Oxblood Code */}
        <section aria-labelledby="curated-system-heading" className="mt-12 sm:mt-16 p-5 sm:p-8 bg-[#1A1A1A] border border-[#5C0A0A] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5 sm:gap-6">
          <div>
            <div className="font-mono text-[10px] text-[#D4AF37] tracking-widest uppercase">
              THE CURATED SYSTEM
            </div>
            <h2 id="curated-system-heading" className="font-display text-lg sm:text-xl text-[#F5F5F0] uppercase tracking-wider mt-1">
              THE OXBLOOD CODE ($27)
            </h2>
            <p className="font-body text-xs text-[#9A9A9A] mt-1.5 sm:mt-2 max-w-md">
              37 pages · 12-piece capsule · 21 outfit formulas. Build your complete nocturnal wardrobe.
            </p>
          </div>
          <a
            href={VERIFIED_URLS.oxbloodCodeProduct}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center px-6 py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] font-mono text-xs tracking-widest uppercase border border-[#5C0A0A] whitespace-nowrap transition-colors"
          >
            EXPLORE THE CODE
          </a>
        </section>

        {/* Related Articles Section */}
        {relatedArticles.length > 0 && (
          <section aria-labelledby="related-reading-heading" className="mt-14 sm:mt-20 pt-8 sm:pt-12 border-t border-[#1A1A1A]">
            <h2 id="related-reading-heading" className="font-mono text-xs text-[#D4AF37] tracking-widest uppercase mb-4 sm:mb-6">
              FURTHER READING
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {relatedArticles.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectArticle(rel)}
                  className="p-4 sm:p-6 bg-[#1A1A1A] border border-[#1A1A1A] hover:border-[#5C0A0A] active:border-[#D4AF37]/50 transition-all cursor-pointer group"
                >
                  <div className="font-mono text-[10px] text-[#9A9A9A] uppercase mb-1.5 sm:mb-2">
                    {rel.category} · {rel.readTime}
                  </div>
                  <h3 className="font-headline text-base sm:text-lg text-[#F5F5F0] group-hover:text-[#D4AF37] transition-colors leading-snug">
                    {rel.title}
                  </h3>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
