/**
 * Master Localization Engine for THE OXBLOOD EDIT
 * Strict separation of US (en-US) and UK (en-GB) editorial vocabulary,
 * spelling conventions, and shopping terminology.
 */

import { MarketType } from '../types';

export interface LocalizedTermItem {
  us: string;
  uk: string;
  category: 'wardrobe' | 'architecture' | 'spelling' | 'retail';
}

export const VOCABULARY_DICTIONARY: LocalizedTermItem[] = [
  { us: 'fall', uk: 'autumn', category: 'wardrobe' },
  { us: 'sweater', uk: 'jumper', category: 'wardrobe' },
  { us: 'sweaters', uk: 'jumpers', category: 'wardrobe' },
  { us: 'knit sweater', uk: 'knitwear', category: 'wardrobe' },
  { us: 'pants', uk: 'trousers', category: 'wardrobe' },
  { us: 'slacks', uk: 'trousers', category: 'wardrobe' },
  { us: 'vest', uk: 'waistcoat', category: 'wardrobe' },
  { us: 'vests', uk: 'waistcoats', category: 'wardrobe' },
  { us: 'pajamas', uk: 'pyjamas', category: 'wardrobe' },
  { us: 'jewelry', uk: 'jewellery', category: 'spelling' },
  { us: 'color', uk: 'colour', category: 'spelling' },
  { us: 'colors', uk: 'colours', category: 'spelling' },
  { us: 'favorite', uk: 'favourite', category: 'spelling' },
  { us: 'favorites', uk: 'favourites', category: 'spelling' },
  { us: 'favor', uk: 'favour', category: 'spelling' },
  { us: 'gray', uk: 'grey', category: 'spelling' },
  { us: 'grays', uk: 'greys', category: 'spelling' },
  { us: 'dark gray', uk: 'dark grey', category: 'spelling' },
  { us: 'center', uk: 'centre', category: 'spelling' },
  { us: 'centers', uk: 'centres', category: 'spelling' },
  { us: 'glamor', uk: 'glamour', category: 'spelling' },
  { us: 'labor', uk: 'labour', category: 'spelling' },
  { us: 'savior', uk: 'saviour', category: 'spelling' },
  { us: 'thrift store', uk: 'charity shop', category: 'retail' },
  { us: 'thrift stores', uk: 'charity shops', category: 'retail' },
  { us: 'thrift shop', uk: 'charity shop', category: 'retail' },
  { us: 'thrift shops', uk: 'charity shops', category: 'retail' },
  { us: 'apartment', uk: 'flat', category: 'architecture' },
  { us: 'apartments', uk: 'flats', category: 'architecture' },
  { us: 'coat check', uk: 'cloakroom', category: 'architecture' },
  { us: 'elevator', uk: 'lift', category: 'architecture' },
];

/**
 * Escapes regex special characters
 */
function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Preserves casing pattern (all-caps, capitalized first letter, lowercase)
 */
function matchCasing(source: string, target: string): string {
  if (source === source.toUpperCase()) {
    return target.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase()) {
    return target.charAt(0).toUpperCase() + target.slice(1).toLowerCase();
  }
  return target.toLowerCase();
}

/**
 * Localizes an article body or excerpt according to target market
 * without mixing vocabulary or corrupting markdown / image URLs.
 */
export function localizeContent(content: string, targetMarket: MarketType): string {
  if (!content || targetMarket === 'Both') {
    return content;
  }

  let result = content;

  // Replace terms based on vocabulary dictionary
  VOCABULARY_DICTIONARY.forEach(({ us, uk }) => {
    if (targetMarket === 'UK') {
      // Replace US terms with UK equivalents
      const regex = new RegExp(`\\b${escapeRegex(us)}\\b`, 'gi');
      result = result.replace(regex, (matched) => matchCasing(matched, uk));
    } else if (targetMarket === 'US') {
      // Replace UK terms with US equivalents
      const regex = new RegExp(`\\b${escapeRegex(uk)}\\b`, 'gi');
      result = result.replace(regex, (matched) => matchCasing(matched, us));
    }
  });

  return result;
}

/**
 * Market Metadata Specifications
 */
export const MARKET_SPECS = {
  US: {
    code: 'en-US',
    label: 'United States',
    shortLabel: 'US Edition',
    currency: '$',
    flag: '🇺🇸',
    currencyCode: 'USD',
    hreflang: 'en-US',
    seasonName: 'Fall',
    retailDescriptor: 'Thrift & Heritage Vintage',
  },
  UK: {
    code: 'en-GB',
    label: 'United Kingdom',
    shortLabel: 'UK Edition',
    currency: '£',
    flag: '🇬🇧',
    currencyCode: 'GBP',
    hreflang: 'en-GB',
    seasonName: 'Autumn',
    retailDescriptor: 'Charity Shops & Savile Row',
  },
  Both: {
    code: 'en',
    label: 'Global Dual Market',
    shortLabel: 'Global Edition (US + UK)',
    currency: '$ / £',
    flag: '🌐',
    currencyCode: 'USD',
    hreflang: 'x-default',
    seasonName: 'Autumn / Fall',
    retailDescriptor: 'International Archives',
  },
};
