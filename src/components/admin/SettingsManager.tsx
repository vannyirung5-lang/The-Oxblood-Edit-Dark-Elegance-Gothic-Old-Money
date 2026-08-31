import React, { useState } from 'react';
import { Settings as SettingsIcon, Check, Shield, Lock, ExternalLink } from 'lucide-react';
import { SiteSettings, MarketType } from '../../types';
import { saveSiteSettings } from '../../services/db';

interface SettingsManagerProps {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  settings,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<SiteSettings>({ ...settings });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettings(formData);
      await onRefresh();
      onSuccess('Brand settings saved to Firestore.');
    } catch (err: any) {
      onError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl bg-[#1A1A1A] border border-[#3D0707] p-8">
      <div>
        <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-[#D4AF37]" />
          <span>BRAND TOKENS & PLATFORM CREDENTIALS</span>
        </h2>
        <p className="font-mono text-xs text-[#9A9A9A] mt-1">
          Global brand identity tokens, signature lines, official contact endpoints, and affiliate links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">Site Title</label>
          <input
            type="text"
            value={formData.siteName}
            onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-display uppercase tracking-wider"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">Signature Line</label>
          <input
            type="text"
            value={formData.signature}
            onChange={(e) => setFormData({ ...formData, signature: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-headline italic"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">Edition Token</label>
          <input
            type="text"
            value={formData.edition}
            onChange={(e) => setFormData({ ...formData, edition: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0] font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">Default Market Filter</label>
          <select
            value={formData.defaultMarket}
            onChange={(e) => setFormData({ ...formData, defaultMarket: e.target.value as MarketType })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
          >
            <option value="Both">Both (US & UK Dual Localization)</option>
            <option value="US">US Exclusively</option>
            <option value="UK">UK Exclusively</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">Official Contact Email</label>
          <input
            type="email"
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">Administrator Email</label>
          <input
            type="email"
            value={formData.adminEmail}
            onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">
            Gumroad Product URL (The Oxblood Code $27)
          </label>
          <input
            type="url"
            value={formData.gumroadUrl}
            onChange={(e) => setFormData({ ...formData, gumroadUrl: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#D4AF37] font-mono"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">
            Amazon Affiliate Storefront URL
          </label>
          <input
            type="url"
            value={formData.affiliateUrl}
            onChange={(e) => setFormData({ ...formData, affiliateUrl: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#D4AF37] font-mono"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">
            Official FTC Affiliate Disclosure
          </label>
          <textarea
            value={formData.affiliateDisclosure}
            onChange={(e) => setFormData({ ...formData, affiliateDisclosure: e.target.value })}
            rows={2}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#F5F5F0]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-mono text-[#9A9A9A] uppercase mb-1">
            Pinterest Editorial Board URL
          </label>
          <input
            type="url"
            value={formData.pinterestUrl}
            onChange={(e) => setFormData({ ...formData, pinterestUrl: e.target.value })}
            className="w-full bg-[#0A0A0A] border border-[#1A1A1A] px-3 py-2 text-xs text-[#D4AF37] font-mono"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#0A0A0A] flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] text-xs font-mono uppercase border border-[#5C0A0A] flex items-center gap-2"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Settings to Firestore'}</span>
        </button>
      </div>
    </form>
  );
};
