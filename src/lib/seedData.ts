/**
 * Verified Initial Seed Data for THE OXBLOOD EDIT
 * Real editorial content following exact brand voice, US/UK terminology separation,
 * and aesthetic rules.
 */

import { Article, Category, HomepageSection, SiteSettings, AffiliateLink, MediaItem, Tag, Product } from '../types';
import { BRAND, VERIFIED_PRODUCTS, VERIFIED_URLS } from './constants';

export const INITIAL_TAGS: Tag[] = [
  { id: 'dark-elegance', name: 'Dark Elegance', slug: 'dark-elegance' },
  { id: 'vamp-romantic', name: 'Vamp Romantic', slug: 'vamp-romantic' },
  { id: 'gothic-old-money', name: 'Gothic Old Money', slug: 'gothic-old-money' },
  { id: 'dark-romance', name: 'Dark Romance', slug: 'dark-romance' },
  { id: 'thrifted-luxury', name: 'Thrifted Luxury', slug: 'thrifted-luxury' },
  { id: 'dark-beauty', name: 'Dark Beauty', slug: 'dark-beauty' },
  { id: 'moody-interiors', name: 'Moody Interiors', slug: 'moody-interiors' },
];

export const INITIAL_PRODUCTS: Product[] = VERIFIED_PRODUCTS;


export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'fashion',
    name: 'FASHION',
    slug: 'fashion',
    description: 'Vamp romantic tailoring, nocturnal silhouettes, bias-cut silk, and structured outerwear.',
    coverImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    order: 1,
  },
  {
    id: 'beauty',
    name: 'BEAUTY',
    slug: 'beauty',
    description: 'Stained blackberry lips, velvet skin, chiaroscuro shadow play, and dark rose olfaction.',
    coverImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    order: 2,
  },
  {
    id: 'interiors',
    name: 'INTERIORS',
    slug: 'interiors',
    description: 'Wax candlelight, dark walnut paneling, velvet drapes, and antique gilt accents.',
    coverImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    order: 3,
  },
  {
    id: 'thrift',
    name: 'THRIFT',
    slug: 'thrift',
    description: 'The art of finding silk, heavy wool, and vintage brass in flea markets and charity shops.',
    coverImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    order: 4,
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'the-twelve-piece-nocturnal-capsule',
    title: 'The Twelve-Piece Nocturnal Capsule: Architecture of a Signature',
    slug: 'the-twelve-piece-nocturnal-capsule',
    excerpt: 'Twelve pieces. Twenty-one formulas. One unmistakable signature. How to edit your wardrobe down to dark deliberate essentials.',
    body: `### The Principle of Elimination

A wardrobe is not built by accumulation. It is revealed by ruthless elimination.

When you can't name the formula, it isn't a look — it's an accident with accessories. 

The Oxblood capsule relies on twelve foundational items. Each piece operates across three lighting conditions: overcast daylight, twilight, and midnight black tie.

### The Foundation Layers

1. **The Bias Silk Slip Dress**: 100% heavy mulberry silk. Cut on the bias to drape without clinging. Worn under an oversized wool coat for day, alone with kidskin gloves for evening.
2. **The Chantilly Lace Layer**: Semi-sheer, high-neck, long-sleeved. It peeks from beneath heavy knitwear and velvet cuffs.
3. **The Tailored Velvet Blazer**: Sharp shoulders. Dense cotton pile. In raven black or deep oxblood. It turns every casual pairing into formal armor.

### The Exterior Shell

The silhouette must have gravity. A floor-sweeping maxi wool trench coat anchors the entire visual line.

Keep the palette dark. Keep the detail deliberate. Keep one secret.`,
    heroImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    category: 'FASHION',
    tags: ['Capsule Wardrobe', 'Velvet', 'Silk', 'Dark Elegance'],
    market: 'Both',
    status: 'published',
    featured: true,
    publishDate: '2026-08-15T12:00:00Z',
    author: 'The Oxblood Edit',
    readTime: '4 min read',
    seoTitle: 'The 12-Piece Nocturnal Capsule Wardrobe | The Oxblood Edit',
    metaDescription: 'Twelve pieces. Twenty-one formulas. The foundational dark romantic wardrobe matrix for US and UK wardrobes.',
    altText: 'Dark velvet blazer and bias silk slip dress in chiaroscuro lighting',
  },
  {
    id: 'london-charity-shop-codes',
    title: 'London Charity Shop Codes: Finding Heavy Wool and Antique Brass',
    slug: 'london-charity-shop-codes',
    excerpt: 'How to navigate Chelsea and Marylebone charity shops for 100% virgin wool coats and vintage signet rings in the UK autumn.',
    body: `### The Geography of the Edit

The British charity shop remains the greatest untapped archive of gothic old money tailoring.

The strategy requires discipline. Skip the high-street polyester rails. Head directly to the heavy coat section and the glass display cabinet at the till.

### Fabric Diagnostics in Overcast Light

- **Weight over label**: Lift the coat. If it lacks heft, pass. You are searching for dense Melton wool or British tweed that sheds London rain.
- **The lining check**: Examine the armholes and hem. Cupro or silk lining indicates bespoke Savile Row or vintage tailoring.
- **Antique jewellery**: Look for hallmarked British sterling silver or oxidized 9ct gold. Signet rings with softened monograms carry generational provenance.

Assemble the pieces with dark ribbed knitwear, heavy brogues, and an umbrella with a polished chestnut handle.`,
    heroImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    category: 'THRIFT',
    tags: ['UK Autumn', 'Charity Shop', 'Vintage Wool', 'Old Money'],
    market: 'UK',
    status: 'published',
    featured: false,
    publishDate: '2026-08-20T10:00:00Z',
    author: 'The Oxblood Edit',
    readTime: '5 min read',
    seoTitle: 'UK Charity Shop Codes: Finding Vintage Wool and Antique Brass',
    metaDescription: 'An insider UK guide to sourcing luxury virgin wool coats and vintage signet jewellery in London charity shops.',
    altText: 'Vintage tweed coat and antique signet ring on weathered London stone',
  },
  {
    id: 'us-fall-tailoring-rules',
    title: 'US Fall Tailoring: The Dark Academia Blueprint for New England',
    slug: 'us-fall-tailoring-rules',
    excerpt: 'Structured wool pants, cashmere sweaters, and oxblood riding boots. Elevating American dark romance without costume tropes.',
    body: `### Cold Weather Discipline

Fall in the Northeast requires structured restraint. 

When the leaves turn and the air chills, the wardrobe shifts from lightweight linens to heavy flannel pants, charcoal cashmere sweaters, and tall riding boots.

### The Three Fall Rules

1. **High-Waisted Flannel Pants**: Double pleats, deep cuffs, draped in charcoal or espresso wool. Pair with a tucked silk shirt and a narrow leather belt.
2. **The Color Discipline**: No neon. No bright orange. Rely strictly on rich oxblood, graphite, dark chocolate, and aged gold jewelry accents.
3. **Thrift Store Sourcing**: Seek out heritage American wool mills—Pendleton, Woolrich vintage wool coats, and solid brass belt buckles.

Dress like a secret in every room you enter.`,
    heroImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
    category: 'FASHION',
    tags: ['US Fall', 'Tailoring', 'Dark Academia', 'Cashmere'],
    market: 'US',
    status: 'published',
    featured: false,
    publishDate: '2026-08-22T14:30:00Z',
    author: 'The Oxblood Edit',
    readTime: '4 min read',
    seoTitle: 'US Fall Tailoring Rules: Dark Academia & Old Money Style',
    metaDescription: 'Essential US fall fashion formulas: high-waisted wool pants, cashmere sweaters, and dark oxblood accents.',
    altText: 'Model in tailored charcoal wool coat and oxblood leather gloves against classic stone architecture',
  },
  {
    id: 'chiaroscuro-beauty-stained-lips-and-velvet-skin',
    title: 'Chiaroscuro Beauty: The Art of the Stained Blackberry Lip',
    slug: 'chiaroscuro-beauty-stained-lips-and-velvet-skin',
    excerpt: 'Seven rules for nocturnal beauty. Diffused berry pigments, satin skin finish, and zero glitter.',
    body: `### The Painterly Approach to Beauty

Beauty in the dark romance archetype is not about perfection. It is about atmosphere.

The face should look like a Renaissance portrait illuminated by a single beeswax candle.

### The Core Protocol

- **The Stained Lip**: Never a razor-sharp gloss line. Dab deep oxblood or blackberry tint onto the center of the lips with a fingertip, blending softly outwards toward the lip line.
- **Velvet Skin**: Avoid blinding highlighters. Prep the skin with barrier oils, then apply sheer tint only where needed.
- **The Scent Signature**: Dark Bulgarian rose, smoky incense, black tea, and Haitian vetiver. Intimate, mysterious, and lingering.`,
    heroImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    category: 'BEAUTY',
    tags: ['Dark Beauty', 'Lip Stain', 'Chiaroscuro', 'Fragrance'],
    market: 'Both',
    status: 'published',
    featured: true,
    publishDate: '2026-08-25T09:15:00Z',
    author: 'The Oxblood Edit',
    readTime: '3 min read',
    seoTitle: 'Chiaroscuro Beauty: Stained Blackberry Lips & Velvet Skin',
    metaDescription: 'Seven rules for nocturnal beauty: diffused berry pigments, satin skin finish, and chiaroscuro shadow play.',
    altText: 'Atmospheric chiaroscuro portrait with stained dark berry lips and candlelit skin',
  },
  {
    id: 'the-moody-library-interior',
    title: 'The Moody Interior: Walnut, Wax Candlelight, and Heavy Velvet',
    slug: 'the-moody-interior',
    excerpt: 'Transforming living spaces into atmospheric private sanctuaries. Light placement, antique textures, and dark pigments.',
    body: `### Creating a Haven from the World

The exterior world is loud, bright, and hurried. Your space should be quiet, shadowed, and deliberate.

### Architectural Fundamentals

1. **Light Below Eye Level**: Turn off ceiling floodlights. Rely solely on floor lamps with dark parchment shades, solid brass table sconces, and pure beeswax tapers.
2. **Dark Walnut and Gilt**: Natural dark woods ground the room. Contrast them with tarnished antique gold mirrors that softly double the candlelight.
3. **Heavy Drapes**: Line windows with dense velvet in charcoal or oxblood to absorb sound and create thermal intimacy.`,
    heroImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    category: 'INTERIORS',
    tags: ['Moody Interiors', 'Dark Wood', 'Candlelight', 'Sanctuary'],
    market: 'Both',
    status: 'published',
    featured: false,
    publishDate: '2026-08-28T16:00:00Z',
    author: 'The Oxblood Edit',
    readTime: '4 min read',
    seoTitle: 'Moody Interior Design: Walnut, Candlelight & Velvet Decor',
    metaDescription: 'How to curate dark romantic interiors with dark walnut paneling, velvet drapes, and antique gilt accents.',
    altText: 'Dark library with floor-to-ceiling books, leather armchairs, and warm candle illumination',
  },
];

export const INITIAL_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    id: 'hero',
    sectionKey: 'hero',
    enabled: true,
    title: 'THE OXBLOOD EDIT',
    subtitle: 'DRESS LIKE A SECRET.',
    description: 'Dark elegance for women who prefer the room slightly darker. Vamp romantic fashion. Gothic old money. Thrifted luxury. Dark beauty.',
    ctaText: 'GET THE FREE STARTER KIT',
    ctaLink: VERIFIED_URLS.leadCaptureForm,
    secondaryCtaText: 'EXPLORE THE EDIT',
    secondaryCtaLink: '#the-edit',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=2000&q=85',
    order: 1,
  },
  {
    id: 'edit_grid',
    sectionKey: 'edit_grid',
    enabled: true,
    title: 'THE EDIT',
    subtitle: 'Four Pillars of Dark Elegance',
    description: 'A curated modular taxonomy across fashion, beauty, interiors, and thrifted archives.',
    order: 2,
  },
  {
    id: 'oxblood_code',
    sectionKey: 'oxblood_code',
    enabled: true,
    title: 'THE OXBLOOD CODE',
    subtitle: 'The 37-Page Master Capsule & Formula Matrix',
    description: '12-piece capsule. 21 outfit formulas. 3 budget tiers. US/UK localized edition. Print-ready tools.',
    ctaText: 'EXPLORE THE OXBLOOD CODE',
    ctaLink: VERIFIED_URLS.oxbloodCodeProduct,
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    order: 3,
  },
  {
    id: 'lead_magnet',
    sectionKey: 'lead_magnet',
    enabled: true,
    title: 'THE VAMP ROMANTIC STARTER KIT',
    subtitle: '12 pieces. 7 beauty rules. 3 rituals.',
    description: 'The complimentary foundational dossier for transitioning into dark elegance. Delivered instantly.',
    ctaText: 'GET THE FREE STARTER KIT',
    ctaLink: VERIFIED_URLS.leadCaptureForm,
    order: 4,
  },
  {
    id: 'journal',
    sectionKey: 'journal',
    enabled: true,
    title: 'THE JOURNAL',
    subtitle: 'Dispatches from the Shadowed Library',
    description: 'Real editorial analysis on dark tailoring, beauty rituals, and vintage provenance.',
    order: 5,
  },
  {
    id: 'affiliate_edit',
    sectionKey: 'affiliate_edit',
    enabled: true,
    title: 'THE AFFILIATE EDIT',
    subtitle: 'Curated Artifacts & Hardware',
    description: 'Selected dark romantic accessories, silk pieces, and antique brass details.',
    ctaText: 'SHOP THE CURATION',
    ctaLink: VERIFIED_URLS.affiliateAmazon,
    order: 6,
  },
  {
    id: 'pinterest',
    sectionKey: 'pinterest',
    enabled: true,
    title: 'THE VISUAL ARCHIVE',
    subtitle: 'Follow The Oxblood Edit on Pinterest',
    description: 'Seven official boards curating US fall style, UK autumn charity shop codes, vamp beauty, and dark interiors.',
    ctaText: 'FOLLOW ON PINTEREST',
    ctaLink: VERIFIED_URLS.pinterest,
    order: 7,
  },
];

export const INITIAL_AFFILIATE_LINKS: AffiliateLink[] = [
  {
    id: 'heavy-silk-bias-slip',
    title: 'Mulberry Silk Bias Maxi Slip',
    description: '19mm pure sand-washed silk with deep V-neckline and fluid drape in midnight raven.',
    category: 'FASHION',
    url: VERIFIED_URLS.affiliateAmazon,
    imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
    priceEstimate: '$128 / £98',
    market: 'Both',
    featured: true,
    disclosure: BRAND.affiliateDisclosure,
  },
  {
    id: 'kidskin-leather-gloves',
    title: 'The Jet-Black Kidskin Gloves',
    description: 'Tapered wrist kidskin gloves in jet black with discreet hand-stitched seams.',
    category: 'FASHION',
    url: VERIFIED_URLS.affiliateAmazon,
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
    priceEstimate: '$75 / £60',
    market: 'Both',
    featured: true,
    disclosure: BRAND.affiliateDisclosure,
  },
  {
    id: 'antique-garnet-brooch',
    title: 'The Garnet Cabochon Pendant',
    description: 'Antiqued bronze finish with faceted deep red crystal cabochon for heavy coats.',
    category: 'FASHION',
    url: VERIFIED_URLS.affiliateAmazon,
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
    priceEstimate: '$34 / £28',
    market: 'Both',
    featured: false,
    disclosure: BRAND.affiliateDisclosure,
  },
  {
    id: 'baroque-pearl-pendant',
    title: 'Baroque Pearl Drop Earrings',
    description: 'Organic asymmetric natural pearl suspended on an oxidized 18k gold vermeil chain.',
    category: 'BEAUTY',
    url: VERIFIED_URLS.affiliateAmazon,
    imageUrl: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&q=80',
    priceEstimate: '$85 / £68',
    market: 'Both',
    featured: true,
    disclosure: BRAND.affiliateDisclosure,
  },
];

export const INITIAL_SETTINGS: SiteSettings = {
  id: 'global',
  siteName: BRAND.name,
  signature: BRAND.signature,
  edition: BRAND.edition,
  contactEmail: BRAND.contactEmail,
  contactSubtext: BRAND.contactNote,
  pinterestUrl: VERIFIED_URLS.pinterest,
  gumroadUrl: VERIFIED_URLS.oxbloodCodeProduct,
  starterKitFormUrl: VERIFIED_URLS.leadCaptureForm,
  affiliateUrl: VERIFIED_URLS.affiliateAmazon,
  affiliateDisclosure: BRAND.affiliateDisclosure,
  adminEmail: 'vannyirung5@gmail.com',
  defaultMarket: 'Both',
};

export const INITIAL_SITE_SETTINGS = INITIAL_SETTINGS;
export const INITIAL_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'media-hero',
    title: 'Hero Editorial Noir - Vamp Romantic',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=2000&q=85',
    altText: 'Dark romantic chiaroscuro portrait with dark curls, deep oxblood lips, and lace choker in candlelit ambience',
    filename: 'hero-editorial-noir.jpg',
    category: 'HERO',
    uploadedAt: '2026-08-30T12:00:00Z',
  },
  {
    id: 'media-fashion',
    title: 'Velvet Tailoring & Silk',
    url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
    altText: 'Chiaroscuro lighting on dark silk dress',
    filename: 'fashion-silk-velvet.jpg',
    category: 'FASHION',
    uploadedAt: '2026-08-30T12:00:00Z',
  },
  {
    id: 'media-beauty',
    title: 'Stained Blackberry Lips',
    url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    altText: 'Nocturnal beauty portrait with dark lip stain',
    filename: 'beauty-blackberry-lips.jpg',
    category: 'BEAUTY',
    uploadedAt: '2026-08-30T12:00:00Z',
  },
  {
    id: 'media-interiors',
    title: 'Atmospheric Moody Library',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    altText: 'Dark walnut wood library with warm candlelight',
    filename: 'interiors-moody-library.jpg',
    category: 'INTERIORS',
    uploadedAt: '2026-08-30T12:00:00Z',
  },
  {
    id: 'media-thrift',
    title: 'Vintage Wool & Stone',
    url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    altText: 'Vintage tweed coat on rainy London stone',
    filename: 'thrift-london-wool.jpg',
    category: 'THRIFT',
    uploadedAt: '2026-08-30T12:00:00Z',
  },
];

export const INITIAL_MEDIA = INITIAL_MEDIA_ITEMS;

