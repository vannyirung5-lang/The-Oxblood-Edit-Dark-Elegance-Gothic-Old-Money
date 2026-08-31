/**
 * Brand Constants & Verified Information for THE OXBLOOD EDIT
 * Strictly adheres to truth rules, verified links, exact 12 pieces, and 3 rituals.
 */

import { PinterestBoard, Product } from '../types';

export const BRAND = {
  name: 'THE OXBLOOD EDIT',
  wordmark: 'The Oxblood Edit',
  signature: 'DRESS LIKE A SECRET.',
  edition: 'The Oxblood Edit · MMXXVI',
  positioning: 'A luxury editorial system for women who want dark elegance without costume gothic.',
  archetype: 'Old Money × Femme Fatale × Dark Academia',
  tagline: 'Dark elegance for women who prefer the room slightly darker. Vamp romantic fashion. Gothic old money. Thrifted luxury. Dark beauty.',
  subtagline: 'Vamp romantic fashion. Gothic old money. Thrifted luxury. Dark beauty.',
  contactEmail: 'theoxbloodedit@gmail.com',
  contactNote: 'a human reads every reply.',
  affiliateDisclosure: 'Some links are affiliate — they support The Oxblood Edit at no cost to you.',
  year: 'MMXXVI',
};

export const VERIFIED_URLS = {
  leadCaptureForm: 'https://docs.google.com/forms/d/e/1FAIpQLSefnysCplqo7qvd7jeXc8O2NgRzLIO_GxmZ8N9OMyNrDlWwmA/viewform',
  oxbloodCodeProduct: 'https://theoxblood.gumroad.com/l/ehczlj',
  affiliateAmazon: 'https://amzn.to/4gf2tmp',
  pinterest: 'https://www.pinterest.com/theoxbloodedit/',
  email: 'mailto:theoxbloodedit@gmail.com',
};

// The EXACT 12 Pieces (Do not rename or add pieces)
export const EXACT_TWELVE_PIECES = [
  {
    id: 'slip-dress',
    name: 'slip dress',
    displayName: 'Silk Slip Dress',
    description: 'Bias-cut fluid silk in obsidian or midnight oxblood. The nocturnal foundation of every nocturnal silhouette.',
    fabric: '100% Mulberry Silk / Heavy Satin',
    role: 'Primary Foundation Layer',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'lace',
    name: 'lace',
    displayName: 'Chantilly Lace Layer',
    description: 'Semi-sheer floral or geometric Chantilly mesh. Designed for layered cuffs, high collars, and shadowed textures.',
    fabric: 'Vintage Chantilly / Guipure Cotton',
    role: 'Textural Modifier',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'velvet-blazer',
    name: 'velvet blazer',
    displayName: 'Tailored Velvet Blazer',
    description: 'Structured shoulders with deep oxblood or raven pile velvet. Evoking 1970s Savile Row romanticism.',
    fabric: 'Deep Cotton Velvet / Silk Lining',
    role: 'Architectural Anchor',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'wool-coat',
    name: 'wool coat',
    displayName: 'Maxi Wool Trench Coat',
    description: 'Full-length heavy Melton wool with sharp storm flaps and an exaggerated lapel. Uncompromising shelter.',
    fabric: '100% Virgin Melton Wool',
    role: 'Exterior Shell',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'gloves',
    name: 'gloves',
    displayName: 'Kidskin Leather Gloves',
    description: 'Elbow-length or wrist-tapered lambskin in midnight black. Precision tactile restraint.',
    fabric: 'Supple Lambskin Leather / Silk Lining',
    role: 'Gesture Framing',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'boots',
    name: 'boots',
    displayName: 'Sculpted Leather Riding Boots',
    description: 'Knee-high equestrian or pointed-toe Chelsea boots in mirror-polished calfskin. Quiet authority.',
    fabric: 'Box Calfskin Leather',
    role: 'Grounding Vector',
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'handbag',
    name: 'handbag',
    displayName: 'Structured Frame Handbag',
    description: 'Vintage doctor bag or structured clasp satchel in burgundy embossed leather with brass hardware.',
    fabric: 'Embossed Leather / Brass Clasp',
    role: 'Talismanic Vessel',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'scarf',
    name: 'scarf',
    displayName: 'Narrow Silk Lavallière',
    description: 'Monochromatic black silk chiffon or damask scarf. Worn loosely knotted or draped over the collarbone.',
    fabric: 'Silk Chiffon / Jacquard',
    role: 'Fluid Accent',
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'brooch',
    name: 'brooch',
    displayName: 'Victorian Antique Brooch',
    description: 'Darkened antique bronze or garnet-set pin placed deliberately on a heavy lapel or high neckline.',
    fabric: 'Antique Brass / Garnet Glass',
    role: 'Point Focus',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'signet',
    name: 'signet',
    displayName: 'Engraved Heavy Signet Ring',
    description: 'Solid brass or oxidized gold signet with a blank intaglio or engraved family crest.',
    fabric: 'Solid Brass / 14k Gold Vermeil',
    role: 'Tactile Signature',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pearls',
    name: 'pearls',
    displayName: 'Baroque Freshwater Pearls',
    description: 'Asymmetric dark or silvered baroque pearls. Imperfect, organic, and worn close to the throat.',
    fabric: 'Organic Baroque Pearls / Silk Thread',
    role: 'Luminous Contrast',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'tights',
    name: 'tights',
    displayName: 'Back-Seam Sheer Tights',
    description: '15-denier graphite or vintage back-seam stockings. Architectural lines beneath wool hems.',
    fabric: '15-Denier Polyamide',
    role: 'Linear Continuity',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
  },
];

// The EXACT 3 Rituals
export const EXACT_THREE_RITUALS = [
  {
    id: 'nightly-reset',
    name: 'the nightly reset',
    tagline: 'Clearing the silhouette before sleep.',
    description: 'Hang wool pieces on shaped cedar. Polish leather boots with unrefined beeswax. Brush velvet pile against the nap with natural bristles. The garments rest so they hold shape tomorrow.',
    frequency: 'Nightly · 5 minutes',
    quote: 'Care is the quietest form of vanity.',
  },
  {
    id: 'sunday-edit',
    name: 'the Sunday edit',
    tagline: 'Curating the week’s three key formulas.',
    description: 'Lay out 5 core pieces in natural overcast light. Assemble exactly 3 formulas for the upcoming week based on forecast and agenda. Zero morning improvisation.',
    frequency: 'Every Sunday · 20 minutes',
    quote: 'When you can’t name the formula, it isn’t a look — it’s an accident with accessories.',
  },
  {
    id: 'monthly-archive',
    name: 'the monthly archive',
    tagline: 'Auditing what remains and what is released.',
    description: 'Remove anything unworn over 30 days into dark cotton storage bags. Log newly acquired vintage pieces into the private ledger with repair notes and fabric composition.',
    frequency: 'First of each month · 30 minutes',
    quote: 'A wardrobe is edited by elimination, never by accumulation.',
  },
];

// The 7 OFFICIAL Pinterest Boards
export const OFFICIAL_PINTEREST_BOARDS: PinterestBoard[] = [
  {
    id: 'us-fall-style-2026',
    title: 'US Fall Style 2026 — Old Money Edition',
    description: 'Tailored wool trenches, dark cashmere sweaters, riding boots, and heritage gold signets.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'uk-autumn-wardrobe',
    title: 'UK Autumn Wardrobe — Charity Shop Codes',
    description: 'Charity shop tweed finds, vintage velvet jumpers, heavy brogues, and rain-slicked London stone style.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'vamp-romantic-fashion',
    title: 'Vamp Romantic Fashion',
    description: 'Silk slip dresses, Chantilly lace sleeves, structured corsetry, and floor-sweeping noir velvet.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dark-romance-booktok',
    title: 'Dark Romance BookTok Outfits',
    description: 'Nocturnal library aesthetics, deep oxblood palettes, leather trench coats, and literary femme fatale ensembles.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'gothic-jewelry',
    title: 'Gothic Jewelry & Accessories',
    description: 'Baroque irregular pearls, garnet cabochon rings, antique bronze brooches, and kidskin gloves.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dark-elegance-interiors',
    title: 'Dark Elegance Interiors',
    description: 'Moody library interiors, wax candlelight, dark walnut paneling, velvet drapery, and antique gilt mirrors.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'vamp-romantic-beauty',
    title: 'Vamp Romantic Beauty',
    description: 'Stained blackberry lips, alabaster skin, smoky graphite eyes, and dark rose fragrances.',
    url: 'https://www.pinterest.com/theoxbloodedit/',
    coverImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80',
  },
];

// Verified Products (Only these 2 - Free & Paid)
export const VERIFIED_PRODUCTS: Product[] = [
  {
    id: 'vamp-romantic-starter-kit',
    name: 'The Vamp Romantic Starter Kit',
    subtitle: 'Free Foundational Editorial Dossier',
    price: 0,
    priceFormatted: 'Complimentary',
    type: 'free',
    description: 'The foundational guide for women transitioning into dark elegance. Delivered instantly to your inbox.',
    details: [
      '12 essential wardrobe pieces curated for dark romance',
      '7 non-negotiable beauty rules for nocturnal aesthetics',
      '3 restorative daily & weekly wardrobe rituals',
      'Instant access via private Google Form dispatch'
    ],
    url: VERIFIED_URLS.leadCaptureForm,
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
    badge: 'FREE STARTER DOSSIER',
    active: true,
    order: 1,
  },
  {
    id: 'the-oxblood-code',
    name: 'The Oxblood Code',
    subtitle: 'The Complete Wardrobe Blueprint & Capsule System',
    price: 27,
    priceFormatted: '$27',
    type: 'paid',
    description: 'A 37-page master system engineered for women who want dark elegance without costume gothic.',
    details: [
      '37-page full-color editorial master dossier',
      '12-piece core modular capsule framework',
      '21 tested outfit formulas for day, twilight, and black tie',
      '3 budget tiers: High Street, Vintage & Thrift, Luxury Investment',
      'US and UK localized edition with dedicated shopping glossaries',
      'Print-ready wardrobe matrix & ritual checklists'
    ],
    url: VERIFIED_URLS.oxbloodCodeProduct,
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80',
    badge: 'OFFICIAL SYSTEM · $27',
    active: true,
    order: 2,
  },
];

// US vs UK Terminology Glossary
export const LOCALIZED_TERMINOLOGY = {
  US: {
    marketLabel: 'United States',
    flag: '🇺🇸',
    currency: '$',
    season: 'fall',
    sweater: 'sweater',
    pants: 'pants',
    jewelry: 'jewelry',
    color: 'color',
    thriftStore: 'thrift store',
    apartment: 'apartment',
    coatCheck: 'coat check',
  },
  UK: {
    marketLabel: 'United Kingdom',
    flag: '🇬🇧',
    currency: '£',
    season: 'autumn',
    sweater: 'jumper',
    pants: 'trousers',
    jewelry: 'jewellery',
    color: 'colour',
    thriftStore: 'charity shop',
    apartment: 'flat',
    coatCheck: 'cloakroom',
  },
};
