/**
 * Technical SEO Engine for THE OXBLOOD EDIT
 * Manages Dynamic Meta Tags, Canonical URLs, Hreflang Localization, Open Graph,
 * Twitter Cards, Robots directives, and JSON-LD Structured Data without duplicates.
 */

import { Article, SiteSettings, Category } from '../types';
import { BRAND, VERIFIED_URLS } from './constants';

export interface SeoProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  article?: Article | null;
  category?: Category | string | null;
  settings?: SiteSettings | null;
  market?: 'US' | 'UK' | 'Both';
  keywords?: string;
  robots?: string;
}

/**
 * Clean string to URL slug
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/&/g, '-and-') // Replace & with 'and'
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

/**
 * Sets or creates a meta tag in document head
 */
function setMetaTag(attributeName: 'name' | 'property', attributeValue: string, content: string) {
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Sets or creates a link tag in document head
 */
function setLinkTag(rel: string, href: string, extraAttributes: Record<string, string> = {}) {
  let selector = `link[rel="${rel}"]`;
  if (extraAttributes.hreflang) {
    selector += `[hreflang="${extraAttributes.hreflang}"]`;
  }
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
  Object.entries(extraAttributes).forEach(([key, val]) => {
    element?.setAttribute(key, val);
  });
}

/**
 * Injects or updates JSON-LD script in document head
 */
function setStructuredDataScript(id: string, data: object) {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data, null, 2);
}

/**
 * Master SEO update function called dynamically whenever route, article, or market shifts
 */
export function updateSeoMetadata(props: SeoProps) {
  if (typeof document === 'undefined') return;

  const baseUrl = (props.settings?.canonicalUrl || 'https://theoxbloodedit.com').replace(/\/+$/, '');
  const defaultTitle = props.settings?.seoTitle || `${BRAND.name} — ${BRAND.signature}`;
  const defaultDesc =
    props.settings?.metaDescription ||
    `${BRAND.positioning} ${BRAND.tagline} ${BRAND.subtagline}`;
  const defaultImage =
    props.settings?.ogImageUrl ||
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85';
  const robotsDirective = props.settings?.robotsDirective || 'index, follow, max-image-preview:large';

  let pageTitle = defaultTitle;
  let pageDescription = defaultDesc;
  let canonicalUrl = `${baseUrl}/`;
  let ogImage = defaultImage;
  let ogType: 'website' | 'article' = props.ogType || 'website';
  let imageAlt = 'The Oxblood Edit — Dark Elegance & Nocturnal Editorial';

  // 1. Article-Specific Metadata
  if (props.article) {
    pageTitle = props.article.seoTitle
      ? `${props.article.seoTitle} | ${BRAND.name}`
      : `${props.article.title} | ${BRAND.name}`;
    pageDescription = props.article.metaDescription || props.article.excerpt;
    canonicalUrl = `${baseUrl}/journal/${props.article.slug}`;
    ogImage = props.article.heroImage || defaultImage;
    ogType = 'article';
    imageAlt = props.article.altText || props.article.title;
  } else if (props.category) {
    const categoryName = typeof props.category === 'string' ? props.category : props.category.name;
    pageTitle = `${categoryName} Archives | ${BRAND.name}`;
    pageDescription = `Curated nocturnal editorial archives, articles, and formulas for ${categoryName.toLowerCase()} in dark romantic style.`;
    canonicalUrl = `${baseUrl}/category/${slugify(categoryName)}`;
  }

  // Set Document Title
  document.title = pageTitle;

  // Set Core Meta
  setMetaTag('name', 'description', pageDescription);
  setMetaTag('name', 'keywords', props.keywords || props.settings?.keywords || 'dark elegance, vamp romantic, gothic old money, dark romance, thrifted luxury, dark beauty');
  setMetaTag('name', 'robots', props.robots || robotsDirective);
  setMetaTag('name', 'author', props.article?.author || BRAND.name);

  // Set Canonical Link
  setLinkTag('canonical', canonicalUrl);

  // Set Hreflang Localization Tags
  setLinkTag('alternate', `${baseUrl}/?market=US`, { hreflang: 'en-US' });
  setLinkTag('alternate', `${baseUrl}/?market=UK`, { hreflang: 'en-GB' });
  setLinkTag('alternate', `${baseUrl}/`, { hreflang: 'x-default' });

  // Open Graph
  setMetaTag('property', 'og:title', pageTitle);
  setMetaTag('property', 'og:description', pageDescription);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('property', 'og:image:alt', imageAlt);
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:site_name', BRAND.name);
  setMetaTag('property', 'og:locale', props.market === 'UK' ? 'en_GB' : 'en_US');
  setMetaTag('property', 'og:locale:alternate', props.market === 'UK' ? 'en_US' : 'en_GB');

  // Twitter Cards
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', pageTitle);
  setMetaTag('name', 'twitter:description', pageDescription);
  setMetaTag('name', 'twitter:image', ogImage);
  setMetaTag('name', 'twitter:image:alt', imageAlt);

  // 2. Structured Data: Organization & WebSite Schema
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: BRAND.name,
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/logo.png`,
      caption: BRAND.name,
    },
    email: BRAND.contactEmail,
    description: BRAND.positioning,
    slogan: BRAND.signature,
    foundingDate: '2026',
    sameAs: [VERIFIED_URLS.pinterest],
    contactPoint: {
      '@type': 'ContactPoint',
      email: BRAND.contactEmail,
      contactType: 'editorial inquiries',
      availableLanguage: ['English'],
    },
  };

  const webSiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: baseUrl,
    name: BRAND.name,
    description: BRAND.tagline,
    inLanguage: ['en-US', 'en-GB'],
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
  };

  // 3. BreadcrumbList Schema
  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${baseUrl}/`,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'The Journal',
      item: `${baseUrl}/#journal`,
    },
  ];

  if (props.article) {
    breadcrumbItems.push(
      {
        '@type': 'ListItem',
        position: 3,
        name: props.article.category,
        item: `${baseUrl}/category/${slugify(props.article.category)}`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: props.article.title,
        item: canonicalUrl,
      }
    );
  } else if (props.category) {
    const categoryName = typeof props.category === 'string' ? props.category : props.category.name;
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: categoryName,
      item: canonicalUrl,
    });
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems,
  };

  // 4. Product Schema (The Oxblood Code $27 Master System)
  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${baseUrl}/#product-oxblood-code`,
    name: 'The Oxblood Code — 12-Piece Nocturnal Capsule System',
    description: 'A 37-page master digital editorial system for women who want dark elegance without costume gothic. Contains the 12-piece core modular capsule, 21 outfit formulas, and US/UK shopping guides.',
    image: `${baseUrl}/assets/oxblood-code-cover.jpg`,
    brand: {
      '@type': 'Brand',
      name: BRAND.name,
    },
    offers: {
      '@type': 'Offer',
      url: VERIFIED_URLS.oxbloodCodeProduct,
      priceCurrency: 'USD',
      price: '27.00',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: BRAND.name,
      },
    },
  };

  // 5. Article Schema (When reading an article)
  let articleSchema = null;
  if (props.article) {
    const pubDate = props.article.publishDate || new Date().toISOString();
    const modDate = props.article.updatedAt || pubDate;
    const inLang = props.article.market === 'UK' ? 'en-GB' : props.article.market === 'US' ? 'en-US' : 'en';

    articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': `${canonicalUrl}#article`,
      headline: props.article.seoTitle || props.article.title,
      description: props.article.metaDescription || props.article.excerpt,
      image: [props.article.heroImage || defaultImage],
      datePublished: pubDate,
      dateModified: modDate,
      inLanguage: inLang,
      articleSection: props.article.category,
      keywords: props.article.tags ? props.article.tags.join(', ') : 'dark elegance',
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: {
        '@type': 'Organization',
        name: props.article.author || BRAND.name,
        url: baseUrl,
      },
      publisher: {
        '@id': `${baseUrl}/#organization`,
      },
    };
  }

  // Inject consolidated graph structured data
  const consolidatedGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema,
      webSiteSchema,
      breadcrumbSchema,
      productSchema,
      ...(articleSchema ? [articleSchema] : []),
    ],
  };

  setStructuredDataScript('seo-structured-data-graph', consolidatedGraph);
}

/**
 * Generates XML Sitemap content adhering strictly to sitemaps.org standards
 */
export function generateSitemapXml(
  baseUrl: string,
  articles: Article[],
  categories: Category[]
): string {
  const cleanBase = (baseUrl || 'https://theoxbloodedit.com').replace(/\/+$/, '');
  const now = new Date().toISOString().substring(0, 10);
  const published = articles.filter((a) => a.status === 'published');

  const coreUrls = [
    { loc: `${cleanBase}/`, priority: '1.0', changefreq: 'daily', lastmod: now },
    { loc: `${cleanBase}/the-edit`, priority: '0.9', changefreq: 'weekly', lastmod: now },
    { loc: `${cleanBase}/journal`, priority: '0.9', changefreq: 'daily', lastmod: now },
    { loc: `${cleanBase}/oxblood-code`, priority: '0.9', changefreq: 'weekly', lastmod: now },
    { loc: `${cleanBase}/starter-kit`, priority: '0.8', changefreq: 'monthly', lastmod: now },
  ];

  const categoryUrls = categories.map((cat) => ({
    loc: `${cleanBase}/category/${slugify(cat.slug || cat.name)}`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: now,
  }));

  const articleUrls = published.map((art) => ({
    loc: `${cleanBase}/journal/${slugify(art.slug)}`,
    priority: art.featured ? '0.9' : '0.8',
    changefreq: 'monthly',
    lastmod: (art.updatedAt || art.publishDate || now).substring(0, 10),
  }));

  const allUrls = [...coreUrls, ...categoryUrls, ...articleUrls];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en-US" href="${u.loc}?market=US"/>
    <xhtml:link rel="alternate" hreflang="en-GB" href="${u.loc}?market=UK"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${u.loc}"/>
  </url>`
  )
  .join('\n')}
</urlset>`;
}

/**
 * Generates robots.txt content adhering to standard crawler specifications
 */
export function generateRobotsTxt(baseUrl: string): string {
  const cleanBase = (baseUrl || 'https://theoxbloodedit.com').replace(/\/+$/, '');
  return `# THE OXBLOOD EDIT Robots.txt
# Strict Crawl Specification

User-agent: *
Allow: /
Disallow: /#admin
Disallow: /admin
Disallow: /api/

# Sitemaps
Sitemap: ${cleanBase}/sitemap.xml
`;
}
