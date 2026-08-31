/**
 * Dynamic SEO Head Component
 * Automatically synchronizes document title, canonical URLs, hreflang links,
 * Open Graph, Twitter cards, and Article/BreadcrumbList JSON-LD structured data.
 */

import React, { useEffect } from 'react';
import { Article, Category, SiteSettings } from '../types';
import { updateSeoMetadata } from '../lib/seo';
import { useMarket } from '../context/MarketContext';

interface SeoHeadProps {
  article?: Article | null;
  category?: Category | string | null;
  settings?: SiteSettings | null;
}

export const SeoHead: React.FC<SeoHeadProps> = ({ article, category, settings }) => {
  const { market } = useMarket();

  useEffect(() => {
    updateSeoMetadata({
      article,
      category,
      settings,
      market,
    });
  }, [article, category, settings, market]);

  return null;
};
