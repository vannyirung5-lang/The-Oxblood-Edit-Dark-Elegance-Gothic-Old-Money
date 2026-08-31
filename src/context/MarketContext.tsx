/**
 * Market Localization Context for THE OXBLOOD EDIT
 * Strict separation of US and UK editorial terminology.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { MarketType } from '../types';
import { LOCALIZED_TERMINOLOGY } from '../lib/constants';

interface MarketContextType {
  market: MarketType;
  setMarket: (market: MarketType) => void;
  t: (termKey: keyof typeof LOCALIZED_TERMINOLOGY.US) => string;
  isUS: boolean;
  isUK: boolean;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

export const MarketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [market, setMarketState] = useState<MarketType>(() => {
    const saved = localStorage.getItem('oxblood_market');
    if (saved === 'US' || saved === 'UK' || saved === 'Both') {
      return saved as MarketType;
    }
    return 'Both';
  });

  const setMarket = (newMarket: MarketType) => {
    setMarketState(newMarket);
    localStorage.setItem('oxblood_market', newMarket);
  };

  const t = (termKey: keyof typeof LOCALIZED_TERMINOLOGY.US): string => {
    if (market === 'UK') {
      return LOCALIZED_TERMINOLOGY.UK[termKey] || LOCALIZED_TERMINOLOGY.US[termKey] || '';
    }
    return LOCALIZED_TERMINOLOGY.US[termKey] || '';
  };

  return (
    <MarketContext.Provider
      value={{
        market,
        setMarket,
        t,
        isUS: market === 'US',
        isUK: market === 'UK',
      }}
    >
      {children}
    </MarketContext.Provider>
  );
};

export function useMarket() {
  const context = useContext(MarketContext);
  if (!context) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
}
