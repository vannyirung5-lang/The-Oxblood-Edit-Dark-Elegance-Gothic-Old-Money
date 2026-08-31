/**
 * THE OXBLOOD EDIT
 * Master Application Architecture
 *
 * Dark Elegance · Vamp Romantic · Gothic Old Money · Dark Romance
 * US / UK Dual-Market Architecture
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MarketProvider } from './context/MarketContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { TheEditGrid } from './components/TheEditGrid';
import { OxbloodCodeSection } from './components/OxbloodCodeSection';
import { LeadMagnetSection } from './components/LeadMagnetSection';
import { JournalSection } from './components/JournalSection';
import { ArticleView } from './components/ArticleView';
import { AffiliateSection } from './components/AffiliateSection';
import { PinterestSection } from './components/PinterestSection';
import { Footer } from './components/Footer';
import { StarterKitModal } from './components/StarterKitModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { SeoHead } from './components/SeoHead';
import {
  Article,
  Category,
  Tag,
  MediaItem,
  Product,
  AffiliateLink,
  HomepageSection,
  SiteSettings,
  LeadCapture,
} from './types';
import {
  getArticles,
  getCategories,
  getTags,
  getMedia,
  getProducts,
  getAffiliateLinks,
  getHomepageSections,
  getSiteSettings,
  getLeads,
  testFirestoreConnection,
} from './services/db';
import {
  INITIAL_ARTICLES,
  INITIAL_CATEGORIES,
  INITIAL_TAGS,
  INITIAL_MEDIA,
  INITIAL_PRODUCTS,
  INITIAL_AFFILIATE_LINKS,
  INITIAL_HOMEPAGE_SECTIONS,
  INITIAL_SITE_SETTINGS,
} from './lib/seedData';

export function TheOxbloodEditApp() {
  const { isAdmin } = useAuth();

  // State for dynamic Firestore collections
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [tags, setTags] = useState<Tag[]>(INITIAL_TAGS);
  const [media, setMedia] = useState<MediaItem[]>(INITIAL_MEDIA);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLink[]>(INITIAL_AFFILIATE_LINKS);
  const [sections, setSections] = useState<HomepageSection[]>(INITIAL_HOMEPAGE_SECTIONS);
  const [settings, setSettings] = useState<SiteSettings>(INITIAL_SITE_SETTINGS);
  const [leads, setLeads] = useState<LeadCapture[]>([]);

  // Navigation & View State
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [starterKitModalOpen, setStarterKitModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch all collections from Firestore with seed fallback
  const refreshData = useCallback(async () => {
    try {
      const [
        fetchedArticles,
        fetchedCategories,
        fetchedTags,
        fetchedMedia,
        fetchedProducts,
        fetchedAffiliates,
        fetchedSections,
        fetchedSettings,
        fetchedLeads,
      ] = await Promise.all([
        getArticles(),
        getCategories(),
        getTags(),
        getMedia(),
        getProducts(),
        getAffiliateLinks(),
        getHomepageSections(),
        getSiteSettings(),
        isAdmin ? getLeads() : Promise.resolve([]),
      ]);

      if (fetchedArticles.length > 0) setArticles(fetchedArticles);
      if (fetchedCategories.length > 0) setCategories(fetchedCategories);
      if (fetchedTags.length > 0) setTags(fetchedTags);
      if (fetchedMedia.length > 0) setMedia(fetchedMedia);
      if (fetchedProducts.length > 0) setProducts(fetchedProducts);
      if (fetchedAffiliates.length > 0) setAffiliateLinks(fetchedAffiliates);
      if (fetchedSections.length > 0) setSections(fetchedSections);
      if (fetchedSettings) setSettings(fetchedSettings);
      if (fetchedLeads.length > 0 || isAdmin) setLeads(fetchedLeads);
    } catch (err) {
      console.warn('Utilizing verified in-memory fallback content:', err);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    testFirestoreConnection();
    refreshData();
  }, [refreshData]);

  // URL Routing listener for back/forward navigation and direct /admin access
  useEffect(() => {
    const handleLocationChange = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname;
      if (hash.startsWith('#article/')) {
        const slug = hash.replace('#article/', '');
        const found = articles.find((a) => a.slug === slug);
        if (found) setSelectedArticle(found);
      } else if (hash === '#admin' || pathname === '/admin' || pathname === '/admin/') {
        setAdminModalOpen(true);
      } else if (hash === '' || hash === '#home') {
        setSelectedArticle(null);
      }
    };

    window.addEventListener('hashchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);
    handleLocationChange();
    return () => {
      window.removeEventListener('hashchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, [articles]);

  const handleSelectArticle = (art: Article) => {
    setSelectedArticle(art);
    window.location.hash = `#article/${art.slug}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromArticle = () => {
    setSelectedArticle(null);
    window.location.hash = '#journal';
    const journalElement = document.getElementById('journal');
    if (journalElement) {
      journalElement.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Handle section / category navigation
  const handleNavigate = (targetId: string) => {
    if (selectedArticle) {
      setSelectedArticle(null);
    }

    if (targetId.startsWith('category-')) {
      const cat = targetId.replace('category-', '').toUpperCase();
      setSelectedCategoryFilter(cat);
      const journalElement = document.getElementById('journal');
      if (journalElement) {
        journalElement.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    if (targetId === 'journal') {
      setSelectedCategoryFilter(null);
      const journalElement = document.getElementById('journal');
      if (journalElement) {
        journalElement.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const elem = document.getElementById(targetId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectCategoryFromGrid = (catSlug: string) => {
    setSelectedCategoryFilter(catSlug.toUpperCase());
    const journalElement = document.getElementById('journal');
    if (journalElement) {
      journalElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F0] selection:bg-[#5C0A0A] selection:text-[#F5F5F0] font-body relative">
      {/* Dynamic SEO Meta Tags, Canonicals, Open Graph & Structured Data */}
      <SeoHead
        article={selectedArticle}
        category={selectedCategoryFilter}
        settings={settings}
      />

      {/* Universal Header */}
      <Header
        onNavigate={handleNavigate}
        onOpenStarterKitModal={() => setStarterKitModalOpen(true)}
      />

      {/* Main View: Article Reader or Editorial Index */}
      {selectedArticle ? (
        <ArticleView
          article={selectedArticle}
          onBack={handleBackFromArticle}
          onSelectArticle={handleSelectArticle}
          allArticles={articles}
        />
      ) : (
        <main>
          {/* Hero Section */}
          <Hero
            heroSection={sections.find((s) => s.sectionKey === 'hero' || s.id === 'hero')}
            mediaList={media}
            onExploreEdit={() => handleNavigate('the-edit')}
            onOpenStarterKitModal={() => setStarterKitModalOpen(true)}
          />

          {/* Section: The Edit (4 Pillars) */}
          <TheEditGrid
            categories={categories}
            onSelectCategory={handleSelectCategoryFromGrid}
          />

          {/* Section: The Oxblood Code Master Product ($27) */}
          <OxbloodCodeSection />

          {/* Section: The Vamp Romantic Starter Kit Lead Magnet */}
          <LeadMagnetSection />

          {/* Section: The Journal (Dispatches & Articles) */}
          <JournalSection
            articles={articles}
            onSelectArticle={handleSelectArticle}
            selectedCategory={selectedCategoryFilter}
            onClearCategoryFilter={() => setSelectedCategoryFilter(null)}
          />

          {/* Section: Curated Affiliate Edit */}
          <AffiliateSection affiliateLinks={affiliateLinks} />

          {/* Section: 7 Official Pinterest Boards */}
          <PinterestSection />
        </main>
      )}

      {/* Universal Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenStarterKitModal={() => setStarterKitModalOpen(true)}
      />

      {/* Starter Kit Modal */}
      <StarterKitModal
        isOpen={starterKitModalOpen}
        onClose={() => setStarterKitModalOpen(false)}
      />

      {/* Editorial Command Centre Admin Modal */}
      {adminModalOpen && (
        <AdminDashboard
          onClose={() => {
            setAdminModalOpen(false);
            if (window.location.hash === '#admin') window.location.hash = '';
            if (window.location.pathname.startsWith('/admin')) {
              window.history.pushState({}, '', '/');
            }
          }}
          articles={articles}
          categories={categories}
          tags={tags}
          media={media}
          products={products}
          affiliateLinks={affiliateLinks}
          sections={sections}
          settings={settings}
          leads={leads}
          onRefreshData={refreshData}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <MarketProvider>
          <TheOxbloodEditApp />
        </MarketProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
