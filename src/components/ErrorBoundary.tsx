/**
 * Error Boundary Component for THE OXBLOOD EDIT
 * Catches unhandled UI errors gracefully and provides a luxury editorial recovery interface.
 */

import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import { BRAND } from '../lib/constants';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  override state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.hash = '';
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F0] flex items-center justify-center p-6 sm:p-12">
          <div className="max-w-xl w-full bg-[#1A1A1A] border border-[#5C0A0A] p-8 sm:p-12 shadow-2xl text-center space-y-6">
            <div className="w-12 h-12 rounded-full bg-[#3D0707] text-[#D4AF37] flex items-center justify-center mx-auto border border-[#5C0A0A]">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div className="font-mono text-[10px] tracking-[0.25em] text-[#D4AF37] uppercase">
              EDITORIAL EXCEPTION
            </div>

            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-wider text-[#F5F5F0]">
              {BRAND.name}
            </h2>

            <p className="font-headline italic text-sm text-[#9A9A9A] leading-relaxed">
              An unexpected interruption occurred while rendering the editorial archives.
            </p>

            {this.state.error && (
              <div className="bg-[#0A0A0A] border border-[#1A1A1A] p-4 text-left font-mono text-[11px] text-[#9A9A9A] max-h-36 overflow-y-auto">
                <span className="text-[#5C0A0A] font-semibold">Exception: </span>
                {this.state.error.message || 'Unknown runtime anomaly'}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#5C0A0A] hover:bg-[#3D0707] text-[#F5F5F0] font-mono text-xs tracking-widest uppercase border border-[#5C0A0A] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>RELOAD ARCHIVE</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
