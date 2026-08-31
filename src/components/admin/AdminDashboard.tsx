import React, { useState } from 'react';
import {
  FileText,
  Layers,
  Tag as TagIcon,
  Image as ImageIcon,
  ShoppingBag,
  Link as LinkIcon,
  Layout,
  Globe,
  Mail,
  Users,
  Settings as SettingsIcon,
  Activity,
  LogOut,
  X,
  Lock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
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
} from '../../types';
import { useAuth } from '../../context/AuthContext';
import { saveHomepageSection, saveMediaItem } from '../../services/db';
import { ArticlesManager } from './ArticlesManager';
import { CategoriesManager } from './CategoriesManager';
import { TagsManager } from './TagsManager';
import { MediaManager } from './MediaManager';
import { ProductsManager } from './ProductsManager';
import { AffiliatesManager } from './AffiliatesManager';
import { HomepageManager } from './HomepageManager';
import { SeoManager } from './SeoManager';
import { LeadsManager } from './LeadsManager';
import { UsersManager } from './UsersManager';
import { SettingsManager } from './SettingsManager';
import { AdminLogin } from './AdminLogin';

interface AdminDashboardProps {
  articles: Article[];
  categories: Category[];
  tags: Tag[];
  media: MediaItem[];
  products: Product[];
  affiliateLinks: AffiliateLink[];
  sections: HomepageSection[];
  settings: SiteSettings;
  leads: LeadCapture[];
  onRefreshData: () => Promise<void>;
  onClose: () => void;
}

type TabType =
  | 'overview'
  | 'articles'
  | 'categories'
  | 'tags'
  | 'media'
  | 'products'
  | 'affiliates'
  | 'homepage'
  | 'seo'
  | 'leads'
  | 'users'
  | 'settings';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  articles,
  categories,
  tags,
  media,
  products,
  affiliateLinks,
  sections,
  settings,
  leads,
  onRefreshData,
  onClose,
}) => {
  const { user, isAdmin, loading: authLoading, signInWithGoogle, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showSuccess = (message: string) => {
    setNotification({ type: 'success', message });
    setTimeout(() => setNotification(null), 4000);
  };

  const showError = (message: string) => {
    setNotification({ type: 'error', message });
    setTimeout(() => setNotification(null), 6000);
  };

  const publishedArticles = articles.filter((a) => a.status === 'published');
  const draftArticles = articles.filter((a) => a.status === 'draft');

  // Auth Guard: Not authenticated or lacks admin clearance
  if ((!user || !isAdmin) && !authLoading) {
    return <AdminLogin isOpen={true} onClose={onClose} />;
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0A] text-[#F5F5F0] flex flex-col font-sans overflow-hidden">
      {/* Top Bar */}
      <header className="h-16 bg-[#0A0A0A] border-b border-[#1A1A1A] px-4 sm:px-6 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#5C0A0A] animate-pulse"></div>
          <div>
            <div className="font-display text-base font-bold tracking-[0.2em] text-[#F5F5F0] uppercase">
              THE OXBLOOD EDIT
            </div>
            <div className="font-mono text-[9px] text-[#D4AF37] tracking-widest uppercase">
              EDITORIAL COMMAND CENTRE · LIVE FIRESTORE
            </div>
          </div>
        </div>

        {/* Notification Toast */}
        {notification && (
          <div
            className={`hidden md:flex items-center gap-2 px-4 py-1.5 text-xs font-mono uppercase border animate-fade-in ${
              notification.type === 'success'
                ? 'bg-[#0A0A0A] border-[#D4AF37] text-[#D4AF37]'
                : 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0]'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            ) : (
              <AlertCircle className="w-4 h-4" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right font-mono text-[10px]">
            <div className="text-[#F5F5F0] truncate max-w-[180px]">{user?.email}</div>
            <div className="text-[#D4AF37]">ROOT ADMINISTRATOR</div>
          </div>

          <button
            onClick={() => signOut()}
            className="p-2 text-[#9A9A9A] hover:text-[#5C0A0A] bg-[#1A1A1A] border border-[#1A1A1A] cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>EXIT CMS</span>
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Mobile Horizontal Sub-nav (only visible on mobile/tablet < md) */}
        <div className="md:hidden bg-[#0A0A0A] border-b border-[#1A1A1A] px-3 py-2 overflow-x-auto flex-shrink-0 scrollbar-none">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <button
              onClick={() => setActiveTab('overview')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'overview'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Overview</span>
            </button>
            <button
              onClick={() => setActiveTab('articles')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'articles'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Articles ({articles.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('categories')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'categories'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Categories</span>
            </button>
            <button
              onClick={() => setActiveTab('tags')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'tags'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <TagIcon className="w-3.5 h-3.5" />
              <span>Tags</span>
            </button>
            <button
              onClick={() => setActiveTab('media')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'media'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Media</span>
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'products'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Products</span>
            </button>
            <button
              onClick={() => setActiveTab('leads')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'leads'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Leads ({leads.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('seo')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'seo'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>SEO</span>
            </button>
            <button
              onClick={() => setActiveTab('homepage')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'homepage'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <Layout className="w-3.5 h-3.5" />
              <span>Homepage</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`min-h-[36px] px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border border-[#5C0A0A]'
                  : 'bg-[#1A1A1A] text-[#9A9A9A] border border-[#1A1A1A]'
              }`}
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        {/* Left Sidebar Navigation (Desktop only) */}
        <aside className="hidden md:block w-64 bg-[#0A0A0A] border-r border-[#1A1A1A] p-3 overflow-y-auto flex-shrink-0">
          <nav className="space-y-1 text-xs font-mono uppercase">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <Activity className="w-4 h-4 text-[#D4AF37]" />
              <span>Overview & Health</span>
            </button>

            <div className="pt-3 pb-1 px-3 text-[10px] font-mono text-[#9A9A9A] tracking-wider">
              Editorial Content
            </div>

            <button
              onClick={() => setActiveTab('articles')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'articles'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileText className="w-4 h-4" />
                <span>Articles</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#D4AF37] border border-[#1A1A1A]">
                {articles.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'categories'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4" />
                <span>Categories</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#9A9A9A]">
                {categories.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('tags')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'tags'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <TagIcon className="w-4 h-4" />
                <span>Tags Taxonomy</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#9A9A9A]">
                {tags.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('media')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'media'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ImageIcon className="w-4 h-4" />
                <span>Media Archive</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#9A9A9A]">
                {media.length}
              </span>
            </button>

            <div className="pt-3 pb-1 px-3 text-[10px] font-mono text-[#9A9A9A] tracking-wider">
              Commerce & Growth
            </div>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'products'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4" />
                <span>Products ($27)</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#D4AF37]">
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('affiliates')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'affiliates'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LinkIcon className="w-4 h-4" />
                <span>Affiliate Links</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#9A9A9A]">
                {affiliateLinks.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('leads')}
              className={`w-full flex items-center justify-between px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'leads'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37]" />
                <span>Reader Leads</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.2 bg-[#0A0A0A] text-[#D4AF37] border border-[#3D0707]">
                {leads.length}
              </span>
            </button>

            <div className="pt-3 pb-1 px-3 text-[10px] font-mono text-[#9A9A9A] tracking-wider">
              Structure & Platform
            </div>

            <button
              onClick={() => setActiveTab('homepage')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'homepage'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <Layout className="w-4 h-4" />
              <span>Homepage Builder</span>
            </button>

            <button
              onClick={() => setActiveTab('seo')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'seo'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>SEO & Sitemap</span>
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Access Control (RBAC)</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#5C0A0A] text-[#F5F5F0] border-l-2 border-[#D4AF37]'
                  : 'text-[#9A9A9A] hover:bg-[#1A1A1A] hover:text-[#F5F5F0]'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              <span>Brand Settings</span>
            </button>
          </nav>
        </aside>

        {/* Content Pane */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto bg-[#0F0F0F]">
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-6xl">
              <div>
                <h1 className="font-display text-3xl text-[#F5F5F0] uppercase tracking-wider">
                  EDITORIAL COMMAND OVERVIEW
                </h1>
                <p className="font-mono text-xs text-[#9A9A9A] mt-1">
                  Real-time synchronization state with production Firestore database.
                </p>
              </div>

              {/* Real Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-[#1A1A1A] border border-[#1A1A1A] space-y-1">
                  <div className="font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                    Published Dispatches
                  </div>
                  <div className="font-display text-3xl font-bold text-[#F5F5F0]">
                    {publishedArticles.length}
                  </div>
                  <div className="font-mono text-[10px] text-[#D4AF37]">
                    {draftArticles.length} in Draft Stage
                  </div>
                </div>

                <div className="p-5 bg-[#1A1A1A] border border-[#1A1A1A] space-y-1">
                  <div className="font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                    Reader Leads Captured
                  </div>
                  <div className="font-display text-3xl font-bold text-[#D4AF37]">
                    {leads.length}
                  </div>
                  <div className="font-mono text-[10px] text-[#9A9A9A]">
                    Starter Kit Opt-ins
                  </div>
                </div>

                <div className="p-5 bg-[#1A1A1A] border border-[#1A1A1A] space-y-1">
                  <div className="font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                    Commerce Dossiers
                  </div>
                  <div className="font-display text-3xl font-bold text-[#F5F5F0]">
                    {products.length}
                  </div>
                  <div className="font-mono text-[10px] text-[#D4AF37]">
                    The Oxblood Code ($27)
                  </div>
                </div>

                <div className="p-5 bg-[#1A1A1A] border border-[#1A1A1A] space-y-1">
                  <div className="font-mono text-[10px] text-[#9A9A9A] uppercase tracking-wider">
                    Media Archive Assets
                  </div>
                  <div className="font-display text-3xl font-bold text-[#F5F5F0]">
                    {media.length}
                  </div>
                  <div className="font-mono text-[10px] text-[#9A9A9A]">
                    Chiaroscuro Photography
                  </div>
                </div>
              </div>

              {/* Quick Actions & Integration Verification */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-[#1A1A1A] border border-[#3D0707] space-y-4">
                  <div className="font-display text-lg text-[#F5F5F0] uppercase tracking-wider">
                    DIRECT CMS ACTIONS
                  </div>
                  <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                    <button
                      onClick={() => setActiveTab('articles')}
                      className="p-3 bg-[#0A0A0A] hover:bg-[#5C0A0A] border border-[#1A1A1A] text-left cursor-pointer transition-colors"
                    >
                      <div className="text-[#D4AF37]">✚ New Dispatch</div>
                      <div className="text-[10px] text-[#9A9A9A]">Write article</div>
                    </button>
                    <button
                      onClick={() => setActiveTab('media')}
                      className="p-3 bg-[#0A0A0A] hover:bg-[#5C0A0A] border border-[#1A1A1A] text-left cursor-pointer transition-colors"
                    >
                      <div className="text-[#D4AF37]">✚ Add Image</div>
                      <div className="text-[10px] text-[#9A9A9A]">Register photo</div>
                    </button>
                    <button
                      onClick={() => setActiveTab('leads')}
                      className="p-3 bg-[#0A0A0A] hover:bg-[#5C0A0A] border border-[#1A1A1A] text-left cursor-pointer transition-colors"
                    >
                      <div className="text-[#D4AF37]">📥 Export Leads</div>
                      <div className="text-[10px] text-[#9A9A9A]">Download CSV</div>
                    </button>
                    <button
                      onClick={() => setActiveTab('seo')}
                      className="p-3 bg-[#0A0A0A] hover:bg-[#5C0A0A] border border-[#1A1A1A] text-left cursor-pointer transition-colors"
                    >
                      <div className="text-[#D4AF37]">🌐 Sitemap.xml</div>
                      <div className="text-[10px] text-[#9A9A9A]">Check indexing</div>
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-[#1A1A1A] border border-[#1A1A1A] space-y-3">
                  <div className="font-display text-lg text-[#F5F5F0] uppercase tracking-wider">
                    SYSTEM INTEGRITY & HEALTH
                  </div>
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between p-2 bg-[#0A0A0A] border border-[#1A1A1A]">
                      <span className="text-[#9A9A9A]">Database Provider</span>
                      <span className="text-[#D4AF37]">Cloud Firestore (Live)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-[#0A0A0A] border border-[#1A1A1A]">
                      <span className="text-[#9A9A9A]">Authentication</span>
                      <span className="text-[#D4AF37]">Firebase Auth (Google OAuth)</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-[#0A0A0A] border border-[#1A1A1A]">
                      <span className="text-[#9A9A9A]">Security Rules</span>
                      <span className="text-[#D4AF37]">Role-Based Enforced</span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-[#0A0A0A] border border-[#1A1A1A]">
                      <span className="text-[#9A9A9A]">Sitemap Generator</span>
                      <span className="text-[#D4AF37]">Live Sync (v0.9)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: ARTICLES */}
          {activeTab === 'articles' && (
            <ArticlesManager
              articles={articles}
              categories={categories}
              tags={tags}
              media={media}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: CATEGORIES */}
          {activeTab === 'categories' && (
            <CategoriesManager
              categories={categories}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: TAGS */}
          {activeTab === 'tags' && (
            <TagsManager
              tags={tags}
              articles={articles}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: MEDIA */}
          {activeTab === 'media' && (
            <MediaManager
              media={media}
              sections={sections}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
              onSetHeroMedia={async (mediaItem, heroMarket) => {
                const heroSection = sections.find((s) => s.sectionKey === 'hero' || s.id === 'hero') || {
                  id: 'hero',
                  sectionKey: 'hero',
                  enabled: true,
                  title: 'THE OXBLOOD EDIT',
                  order: 0,
                };
                const isVid = mediaItem.mediaType === 'video' || mediaItem.url.match(/\.(mp4|webm)($|\?)/i) !== null;
                const updatedHero: HomepageSection = {
                  ...heroSection,
                  activeMediaId: mediaItem.id,
                  mediaType: isVid ? 'video' : 'image',
                  image: isVid ? (heroSection.image || mediaItem.posterUrl || mediaItem.url) : mediaItem.url,
                  videoUrl: isVid ? mediaItem.url : undefined,
                  posterImage: mediaItem.posterUrl || heroSection.posterImage || heroSection.image,
                };
                if (heroMarket && mediaItem.market !== heroMarket) {
                  await saveMediaItem({ ...mediaItem, market: heroMarket });
                }
                await saveHomepageSection(updatedHero);
                await onRefreshData();
              }}
            />
          )}

          {/* TAB: PRODUCTS */}
          {activeTab === 'products' && (
            <ProductsManager
              products={products}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: AFFILIATES */}
          {activeTab === 'affiliates' && (
            <AffiliatesManager
              affiliateLinks={affiliateLinks}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: HOMEPAGE BUILDER */}
          {activeTab === 'homepage' && (
            <HomepageManager
              sections={sections}
              media={media}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: SEO */}
          {activeTab === 'seo' && (
            <SeoManager
              settings={settings}
              articles={articles}
              categories={categories}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: LEADS */}
          {activeTab === 'leads' && (
            <LeadsManager
              leads={leads}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}

          {/* TAB: USERS & ROLES */}
          {activeTab === 'users' && (
            <UsersManager onError={showError} onSuccess={showSuccess} />
          )}

          {/* TAB: SETTINGS */}
          {activeTab === 'settings' && (
            <SettingsManager
              settings={settings}
              onRefresh={onRefreshData}
              onError={showError}
              onSuccess={showSuccess}
            />
          )}
        </main>
      </div>
    </div>
  );
};
