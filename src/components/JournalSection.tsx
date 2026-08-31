/**
 * Journal Section
 * Dynamically displays real published articles from Firestore.
 * Strictly respects the Truth Rule (no fabricated dates, authors, read times).
 * Market-aware vocabulary localization without cross-mixing.
 */

import React, { useState } from 'react';
import { ArrowUpRight, Calendar, Clock, Globe } from 'lucide-react';
import { Article } from '../types';
import { useMarket } from '../context/MarketContext';
import { localizeContent } from '../lib/localization';

interface JournalSectionProps {
  articles: Article[];
  onSelectArticle: (article: Article) => void;
  selectedCategory?: string | null;
  onClearCategoryFilter?: () => void;
}

export const JournalSection: React.FC<JournalSectionProps> = ({
  articles,
  onSelectArticle,
  selectedCategory,
}) => {
  const { market } = useMarket();
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>(selectedCategory || 'ALL');

  // Filter articles by published status, category, and market
  const publishedArticles = articles.filter((art) => art.status === 'published');

  const filteredArticles = publishedArticles.filter((art) => {
    // Market filter: if user selected US or UK, show articles for that market or Both
    if (market !== 'Both' && art.market !== 'Both' && art.market !== market) {
      return false;
    }
    // Category filter
    if (activeCategoryFilter !== 'ALL') {
      return art.category.toUpperCase() === activeCategoryFilter.toUpperCase();
    }
    return true;
  });

  const categoriesList = ['ALL', 'FASHION', 'BEAUTY', 'INTERIORS', 'THRIFT'];

  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(market === 'UK' ? 'en-GB' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <section id="journal" aria-labelledby="journal-main-heading" className="py-16 sm:py-24 bg-[#0A0A0A] border-b border-[#1A1A1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 pb-5 sm:pb-6 border-b border-[#1A1A1A]">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] tracking-[0.25em] sm:tracking-[0.3em] text-[#D4AF37] uppercase mb-1 sm:mb-2">
              DISPATCHES & ARCHIVES
            </div>
            <h2 id="journal-main-heading" className="font-display text-2xl sm:text-4xl text-[#F5F5F0] tracking-[0.14em] sm:tracking-[0.15em] uppercase font-semibold">
              THE JOURNAL
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 sm:gap-2 mt-4 md:mt-0 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategoryFilter(cat)}
                className={`min-h-[40px] px-3 sm:px-3.5 py-2 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase transition-all whitespace-nowrap cursor-pointer flex items-center justify-center ${
                  activeCategoryFilter === cat
                    ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                    : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A] hover:border-[#3D0707] hover:text-[#F5F5F0]'
                }`}
                aria-pressed={activeCategoryFilter === cat}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="py-16 sm:py-20 text-center bg-[#1A1A1A]/40 border border-[#1A1A1A] max-w-2xl mx-auto p-6 sm:p-10">
            <p className="font-headline italic text-base sm:text-lg text-[#F5F5F0] mb-2">
              No entries published yet.
            </p>
            <p className="font-mono text-xs text-[#9A9A9A]">
              Check back soon for new nocturnal editorial dispatches.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredArticles.map((article) => {
              const localizedExcerpt = localizeContent(article.excerpt, market);
              return (
                <article
                  key={article.id}
                  onClick={() => onSelectArticle(article)}
                  className="group bg-[#1A1A1A] border border-[#1A1A1A] hover:border-[#5C0A0A] active:border-[#D4AF37]/50 transition-all duration-300 flex flex-col justify-between cursor-pointer overflow-hidden"
                >
                  {/* Article Card Hero Image */}
                  <div className="relative h-52 sm:h-60 overflow-hidden bg-[#0A0A0A]">
                    <img
                      src={article.heroImage}
                      alt={article.altText || `${article.title} - The Oxblood Edit`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-80 group-hover:opacity-95"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] via-transparent to-transparent"></div>

                    {/* Badges */}
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="font-mono text-[9px] tracking-widest text-[#D4AF37] uppercase px-2 py-0.5 bg-[#0A0A0A]/90 border border-[#3D0707]">
                        {article.category}
                      </span>
                      {article.market !== 'Both' && (
                        <span className="font-mono text-[9px] tracking-widest text-[#F5F5F0] uppercase px-2 py-0.5 bg-[#5C0A0A]/90 border border-[#5C0A0A] flex items-center gap-1">
                          <Globe className="w-2.5 h-2.5" />
                          <span>{article.market} EDITION</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Article Card Body */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Date and Read Time */}
                      <div className="flex items-center gap-2.5 sm:gap-3 font-mono text-[10px] text-[#9A9A9A] tracking-wider mb-2.5 sm:mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#5C0A0A]" />
                          <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#5C0A0A]" />
                          <span>{article.readTime}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-headline text-lg sm:text-xl text-[#F5F5F0] group-hover:text-[#D4AF37] transition-colors leading-snug mb-2.5 sm:mb-3 line-clamp-2">
                        {article.title}
                      </h3>

                      {/* Excerpt */}
                      <p className="font-body text-xs text-[#9A9A9A] leading-relaxed line-clamp-3 mb-4">
                        {localizedExcerpt}
                      </p>
                    </div>

                    {/* Footer & Read Link */}
                    <div className="pt-3.5 sm:pt-4 border-t border-[#0A0A0A] flex items-center justify-between min-h-[36px]">
                      <span className="font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                        {article.author}
                      </span>
                      <span className="font-mono text-xs text-[#D4AF37] tracking-widest uppercase inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        <span>READ</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
