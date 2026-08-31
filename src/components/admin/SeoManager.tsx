import React, { useState } from 'react';
import { Globe, Search, Copy, Check, Download, Share2, ShieldCheck, Code, FileText } from 'lucide-react';
import { SiteSettings, Article, Category } from '../../types';
import { saveSiteSettings } from '../../services/db';
import { generateSitemapXml, generateRobotsTxt } from '../../lib/seo';
import { BRAND } from '../../lib/constants';

interface SeoManagerProps {
  settings: SiteSettings;
  articles: Article[];
  categories?: Category[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const SeoManager: React.FC<SeoManagerProps> = ({
  settings,
  articles,
  categories = [],
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<SiteSettings>({
    ...settings,
    seoTitle: settings.seoTitle || `${BRAND.name} — ${BRAND.signature}`,
    metaDescription:
      settings.metaDescription ||
      'A luxury digital editorial platform for dark elegance, vamp romantic tailoring, gothic old money aesthetic, dark beauty, and thrifted luxury in the US and UK.',
    keywords:
      settings.keywords ||
      'dark elegance, vamp romantic, gothic old money, dark romance, thrifted luxury, dark beauty, moody interiors',
    canonicalUrl: settings.canonicalUrl || 'https://theoxbloodedit.com',
    ogImageUrl:
      settings.ogImageUrl ||
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
    robotsDirective: settings.robotsDirective || 'index, follow, max-image-preview:large',
    googleVerificationId: settings.googleVerificationId || '',
  });

  const [saving, setSaving] = useState(false);
  const [copiedSitemap, setCopiedSitemap] = useState(false);
  const [copiedRobots, setCopiedRobots] = useState(false);
  const [activeTab, setActiveTab] = useState<'meta' | 'sitemap' | 'robots' | 'schema'>('meta');

  const publishedArticles = articles.filter((a) => a.status === 'published');
  const sitemapXml = generateSitemapXml(formData.canonicalUrl || 'https://theoxbloodedit.com', articles, categories);
  const robotsTxt = generateRobotsTxt(formData.canonicalUrl || 'https://theoxbloodedit.com');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(formData);
      await onRefresh();
      onSuccess('SEO settings and metadata updated in Firestore.');
    } catch (err: any) {
      onError(err.message || 'Failed to save SEO settings');
    } finally {
      setSaving(false);
    }
  };

  const copySitemap = () => {
    navigator.clipboard.writeText(sitemapXml);
    setCopiedSitemap(true);
    setTimeout(() => setCopiedSitemap(false), 2000);
  };

  const downloadSitemap = () => {
    const element = document.createElement('a');
    const file = new Blob([sitemapXml], { type: 'text/xml' });
    element.href = URL.createObjectURL(file);
    element.download = 'sitemap.xml';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    onSuccess('sitemap.xml downloaded.');
  };

  const copyRobots = () => {
    navigator.clipboard.writeText(robotsTxt);
    setCopiedRobots(true);
    setTimeout(() => setCopiedRobots(false), 2000);
  };

  const downloadRobots = () => {
    const element = document.createElement('a');
    const file = new Blob([robotsTxt], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'robots.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    onSuccess('robots.txt downloaded.');
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#D4AF37]" />
          <span>SEO COMMAND & CRAWL ENGINE</span>
        </h2>
        <p className="font-mono text-xs text-[#9A9A9A] mt-1">
          Precision meta tags, canonical domains, dual-market hreflang, SERP simulator, XML sitemaps, and robots.txt.
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-[#1A1A1A] gap-4">
        {[
          { id: 'meta', label: 'METADATA & SERP', icon: Search },
          { id: 'sitemap', label: 'XML SITEMAP', icon: Globe },
          { id: 'robots', label: 'ROBOTS.TXT', icon: FileText },
          { id: 'schema', label: 'JSON-LD GRAPH', icon: Code },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`pb-3 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer border-b-2 ${
              activeTab === tab.id
                ? 'border-[#5C0A0A] text-[#D4AF37] font-semibold'
                : 'border-transparent text-[#9A9A9A] hover:text-[#F5F5F0]'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'meta' && (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Core Metadata Form */}
          <div className="p-6 bg-[#1A1A1A] border border-[#3D0707] space-y-4">
            <div className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              1. Global Metadata & Canonical Configuration
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Global SEO Title Tag (50-60 chars optimal)
                </label>
                <input
                  type="text"
                  value={formData.seoTitle || ''}
                  onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                  required
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                />
                <div className="text-[10px] font-mono text-[#9A9A9A] mt-1">
                  Length: {formData.seoTitle?.length || 0} characters
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Meta Description (150-160 chars optimal)
                </label>
                <textarea
                  value={formData.metaDescription || ''}
                  onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                  rows={3}
                  required
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                />
                <div className="text-[10px] font-mono text-[#9A9A9A] mt-1">
                  Length: {formData.metaDescription?.length || 0} characters
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Canonical Domain</label>
                <input
                  type="url"
                  value={formData.canonicalUrl || ''}
                  onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
                  placeholder="https://theoxbloodedit.com"
                  required
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">Robots Directive</label>
                <input
                  type="text"
                  value={formData.robotsDirective || ''}
                  onChange={(e) => setFormData({ ...formData, robotsDirective: e.target.value })}
                  placeholder="index, follow, max-image-preview:large"
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Focus Keywords (Comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.keywords || ''}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  placeholder="dark elegance, vamp romantic, gothic old money..."
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-mono text-[#9A9A9A] uppercase mb-1">
                  Open Graph / Social Sharing Image URL
                </label>
                <input
                  type="url"
                  value={formData.ogImageUrl || ''}
                  onChange={(e) => setFormData({ ...formData, ogImageUrl: e.target.value })}
                  className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save SEO Configuration to Firestore'}</span>
              </button>
            </div>
          </div>

          {/* Visual Simulators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google SERP Snippet Simulator */}
            <div className="p-6 bg-[#1A1A1A] border border-[#1A1A1A] space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#D4AF37] uppercase font-bold">
                <Search className="w-4 h-4" />
                <span>Google Search Simulator (Desktop SERP)</span>
              </div>

              <div className="p-4 bg-[#202124] rounded border border-[#303134] text-left space-y-1">
                <div className="flex items-center gap-1 text-[11px] text-[#bdc1c6] truncate font-sans">
                  <span>{formData.canonicalUrl || 'https://theoxbloodedit.com'}</span>
                  <span className="text-[#9aa0a6]">› journal</span>
                </div>
                <div className="text-base text-[#8ab4f8] hover:underline cursor-pointer font-sans truncate font-medium">
                  {formData.seoTitle || 'THE OXBLOOD EDIT — Dress Like a Secret'}
                </div>
                <div className="text-xs text-[#bdc1c6] font-sans line-clamp-2 leading-relaxed">
                  {formData.metaDescription ||
                    'A luxury digital editorial platform for dark elegance, vamp romantic tailoring, and thrifted luxury.'}
                </div>
              </div>
            </div>

            {/* Social Card (Open Graph) Simulator */}
            <div className="p-6 bg-[#1A1A1A] border border-[#1A1A1A] space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs text-[#D4AF37] uppercase font-bold">
                <Share2 className="w-4 h-4" />
                <span>Social Share (iMessage / Twitter / Facebook)</span>
              </div>

              <div className="bg-[#0A0A0A] border border-[#3D0707] overflow-hidden text-left">
                <div className="h-28 overflow-hidden bg-[#1A1A1A]">
                  <img
                    src={
                      formData.ogImageUrl ||
                      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85'
                    }
                    alt="Social Card Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-1">
                  <div className="text-[10px] font-mono uppercase text-[#9A9A9A]">THEOXBLOODEDIT.COM</div>
                  <div className="font-display text-xs text-[#F5F5F0] uppercase truncate">
                    {formData.seoTitle || 'THE OXBLOOD EDIT'}
                  </div>
                  <div className="text-[11px] text-[#9A9A9A] line-clamp-2 font-body">
                    {formData.metaDescription}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {activeTab === 'sitemap' && (
        <div className="p-6 bg-[#1A1A1A] border border-[#1A1A1A] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
                Dynamic XML Sitemap ({publishedArticles.length + 5} Indexed URLs with hreflang)
              </div>
              <p className="font-mono text-[11px] text-[#9A9A9A] mt-0.5">
                Compliant with Sitemaps.org XML schema with US (en-US) and UK (en-GB) alternates.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copySitemap}
                className="px-3 py-1.5 bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-[#1A1A1A] text-xs font-mono uppercase text-[#F5F5F0] flex items-center gap-1.5 cursor-pointer"
              >
                {copiedSitemap ? <Check className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSitemap ? 'Copied' : 'Copy XML'}</span>
              </button>
              <button
                onClick={downloadSitemap}
                className="px-3 py-1.5 bg-[#5C0A0A] hover:bg-[#3D0707] border border-[#5C0A0A] text-xs font-mono uppercase text-[#F5F5F0] flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .xml</span>
              </button>
            </div>
          </div>

          <pre className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] text-[11px] font-mono text-[#9A9A9A] overflow-x-auto max-h-80">
            {sitemapXml}
          </pre>
        </div>
      )}

      {activeTab === 'robots' && (
        <div className="p-6 bg-[#1A1A1A] border border-[#1A1A1A] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
                Crawl Directives (robots.txt)
              </div>
              <p className="font-mono text-[11px] text-[#9A9A9A] mt-0.5">
                Allows search engine indexing of editorial dispatches while protecting admin endpoints.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyRobots}
                className="px-3 py-1.5 bg-[#0A0A0A] hover:bg-[#1A1A1A] border border-[#1A1A1A] text-xs font-mono uppercase text-[#F5F5F0] flex items-center gap-1.5 cursor-pointer"
              >
                {copiedRobots ? <Check className="w-3.5 h-3.5 text-[#D4AF37]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedRobots ? 'Copied' : 'Copy robots.txt'}</span>
              </button>
              <button
                onClick={downloadRobots}
                className="px-3 py-1.5 bg-[#5C0A0A] hover:bg-[#3D0707] border border-[#5C0A0A] text-xs font-mono uppercase text-[#F5F5F0] flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download robots.txt</span>
              </button>
            </div>
          </div>

          <pre className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] text-[11px] font-mono text-[#9A9A9A] overflow-x-auto max-h-60">
            {robotsTxt}
          </pre>
        </div>
      )}

      {activeTab === 'schema' && (
        <div className="p-6 bg-[#1A1A1A] border border-[#1A1A1A] space-y-4">
          <div>
            <div className="font-mono text-xs text-[#D4AF37] uppercase font-bold">
              Consolidated JSON-LD Graph Schema
            </div>
            <p className="font-mono text-[11px] text-[#9A9A9A] mt-0.5">
              Live Schema.org definitions injected into document head for Google Rich Results.
            </p>
          </div>

          <pre className="p-4 bg-[#0A0A0A] border border-[#1A1A1A] text-[11px] font-mono text-[#D4AF37]/90 overflow-x-auto max-h-80">
            {JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'Organization',
                    '@id': `${formData.canonicalUrl || 'https://theoxbloodedit.com'}/#organization`,
                    name: BRAND.name,
                    url: formData.canonicalUrl || 'https://theoxbloodedit.com',
                    email: BRAND.contactEmail,
                    slogan: BRAND.signature,
                    sameAs: ['https://www.pinterest.com/theoxbloodedit/'],
                  },
                  {
                    '@type': 'WebSite',
                    '@id': `${formData.canonicalUrl || 'https://theoxbloodedit.com'}/#website`,
                    name: BRAND.name,
                    url: formData.canonicalUrl || 'https://theoxbloodedit.com',
                    inLanguage: ['en-US', 'en-GB'],
                  },
                  {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://theoxbloodedit.com/' },
                      { '@type': 'ListItem', position: 2, name: 'The Journal', item: 'https://theoxbloodedit.com/#journal' },
                    ],
                  },
                ],
              },
              null,
              2
            )}
          </pre>
        </div>
      )}
    </div>
  );
};
