/**
 * Core Type Definitions for THE OXBLOOD EDIT
 */

export type MarketType = 'US' | 'UK' | 'Both';

export type ArticleStatus = 'published' | 'draft';

export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  heroImage: string;
  category: string; // 'FASHION' | 'BEAUTY' | 'INTERIORS' | 'THRIFT' | 'JOURNAL'
  tags: string[];
  market: MarketType;
  status: ArticleStatus;
  featured: boolean;
  publishDate: string; // ISO date string
  author: string;
  readTime: string;
  seoTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  altText: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  order: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export type MediaType = 'image' | 'video';
export type MediaSourceType = 'storage' | 'external' | 'local';

export interface MediaItem {
  id: string;
  url: string;
  altText: string;
  filename: string;
  title: string;
  category: string;
  uploadedAt: string;
  dimensions?: string;
  mediaType?: MediaType;
  sourceType?: MediaSourceType;
  storagePath?: string;
  publicUrl?: string;
  posterUrl?: string;
  mimeType?: string;
  sizeBytes?: number;
  width?: number | null;
  height?: number | null;
  durationSeconds?: number | null;
  market?: MarketType;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  priceFormatted: string;
  type: 'free' | 'paid';
  description: string;
  details: string[];
  url: string;
  image: string;
  badge?: string;
  active: boolean;
  order: number;
}

export interface AffiliateLink {
  id: string;
  title: string;
  description: string;
  category: string;
  url: string;
  imageUrl: string;
  priceEstimate?: string;
  market: MarketType;
  featured: boolean;
  disclosure: string;
}

export interface HomepageSection {
  id: string;
  sectionKey: string;
  enabled: boolean;
  title: string;
  subtitle?: string;
  description?: string;
  ctaText?: string;
  ctaLink?: string;
  secondaryCtaText?: string;
  secondaryCtaLink?: string;
  image?: string;
  order: number;
  mediaType?: MediaType;
  videoUrl?: string;
  posterImage?: string;
  activeMediaId?: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  signature: string;
  edition: string;
  contactEmail: string;
  contactSubtext: string;
  pinterestUrl: string;
  gumroadUrl: string;
  starterKitFormUrl: string;
  affiliateUrl: string;
  affiliateDisclosure: string;
  adminEmail: string;
  defaultMarket: MarketType;
  // SEO fields
  seoTitle?: string;
  metaDescription?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  robotsDirective?: string;
  googleVerificationId?: string;
}

export interface LeadCapture {
  id: string;
  email: string;
  market?: MarketType;
  source: string;
  capturedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'admin' | 'editor' | 'reader';
  createdAt?: string;
  updatedAt?: string;
}

export interface PinterestBoard {
  id: string;
  title: string;
  description: string;
  url: string;
  coverImage: string;
  pinCountNote?: string;
}
