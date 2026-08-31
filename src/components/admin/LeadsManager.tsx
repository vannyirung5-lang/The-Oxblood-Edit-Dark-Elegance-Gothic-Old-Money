import React, { useState } from 'react';
import { Mail, Search, Download, Trash2, Shield, Calendar, MapPin } from 'lucide-react';
import { LeadCapture, MarketType } from '../../types';
import { deleteLead } from '../../services/db';

interface LeadsManagerProps {
  leads: LeadCapture[];
  onRefresh: () => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

export const LeadsManager: React.FC<LeadsManagerProps> = ({
  leads,
  onRefresh,
  onError,
  onSuccess,
}) => {
  const [search, setSearch] = useState('');
  const [selectedMarket, setSelectedMarket] = useState<string>('ALL');

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      (lead.source && lead.source.toLowerCase().includes(search.toLowerCase()));
    const matchesMarket =
      selectedMarket === 'ALL' || lead.market === selectedMarket || (!lead.market && selectedMarket === 'Global');
    return matchesSearch && matchesMarket;
  });

  const handleDelete = async (lead: LeadCapture) => {
    if (!window.confirm(`Are you sure you want to delete reader lead "${lead.email}" from Firestore?`)) return;
    try {
      await deleteLead(lead.id);
      await onRefresh();
      onSuccess(`Reader lead "${lead.email}" deleted.`);
    } catch (err: any) {
      onError(err.message || 'Failed to delete lead');
    }
  };

  const exportToCsv = () => {
    if (leads.length === 0) {
      onError('No leads available to export.');
      return;
    }

    const headers = ['ID', 'Email Address', 'Market', 'Opt-in Source', 'Captured Timestamp'];
    const rows = leads.map((l) => [
      `"${l.id}"`,
      `"${l.email}"`,
      `"${l.market || 'Global'}"`,
      `"${l.source || 'Website'}"`,
      `"${l.capturedAt}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `the-oxblood-edit-leads-${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onSuccess(`Exported ${leads.length} reader opt-in leads to CSV.`);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-[#F5F5F0] uppercase tracking-wider flex items-center gap-2">
            <Mail className="w-5 h-5 text-[#D4AF37]" />
            <span>STARTER KIT LEADS ARCHIVE</span>
          </h2>
          <p className="font-mono text-xs text-[#9A9A9A] mt-1">
            {leads.length} verified reader emails captured in Firestore. Export to Klaviyo / Substack / Mailchimp.
          </p>
        </div>

        <button
          onClick={exportToCsv}
          disabled={leads.length === 0}
          className="px-4 py-2 bg-[#5C0A0A] hover:bg-[#3D0707] disabled:opacity-50 text-[#F5F5F0] text-xs font-mono uppercase flex items-center gap-2 border border-[#5C0A0A] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>EXPORT CSV</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#9A9A9A]" />
          <input
            type="text"
            placeholder="Search email address or opt-in source..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#1A1A1A] border border-[#1A1A1A] pl-9 pr-4 py-2 text-xs text-[#F5F5F0]"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'US', 'UK', 'Global'].map((m) => (
            <button
              key={m}
              onClick={() => setSelectedMarket(m)}
              className={`px-3 py-1.5 text-xs font-mono uppercase border cursor-pointer ${
                selectedMarket === m
                  ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#F5F5F0]'
                  : 'bg-[#1A1A1A] border-[#1A1A1A] text-[#9A9A9A]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-[#1A1A1A] border border-[#1A1A1A] overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-[#0A0A0A] text-[#9A9A9A] uppercase border-b border-[#1A1A1A]">
            <tr>
              <th className="p-3">Email Address</th>
              <th className="p-3">Market</th>
              <th className="p-3">Source Location</th>
              <th className="p-3">Captured Timestamp</th>
              <th className="p-3 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0A0A0A]">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#9A9A9A]">
                  No reader leads found matching current query.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr key={lead.id} className="hover:bg-[#0A0A0A]/50">
                  <td className="p-3 font-medium text-[#F5F5F0] flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
                    <span>{lead.email}</span>
                  </td>
                  <td className="p-3 text-[#D4AF37]">{lead.market || 'Global'}</td>
                  <td className="p-3 text-[#9A9A9A]">{lead.source}</td>
                  <td className="p-3 text-[#9A9A9A]">{new Date(lead.capturedAt).toLocaleString()}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDelete(lead)}
                      className="p-1.5 text-[#9A9A9A] hover:text-[#5C0A0A] cursor-pointer"
                      title="Delete Lead"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
