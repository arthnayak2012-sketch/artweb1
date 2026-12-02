'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { addToCart, getCart } from '@/lib/cartStore';
import { getTestPrices, getHealthPackages, getTestPricesFromServer, getHealthPackagesFromServer, matchesSearch, ARTH_EVENTS } from '@/lib/bookingStore';
import type { TestPrice, HealthPackage } from '@/lib/bookingStore';

interface SearchResult {
  id: string;
  name: string;
  price: number;
  category: string;
  type: 'test' | 'checkup';
  badge?: string;
  parameters?: number;
  actualPrice?: number;
}

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'tests' | 'checkups'>('tests');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [cartIds, setCartIds] = useState<Set<string>>(new Set());
  const [addedId, setAddedId] = useState<string | null>(null);
  const [allTests, setAllTests] = useState<TestPrice[]>([]);
  const [allPackages, setAllPackages] = useState<HealthPackage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Load admin-managed tests & packages (server is the source of truth)
  useEffect(() => {
    const load = () => {
      setAllTests(getTestPrices());
      setAllPackages(getHealthPackages());
    };
    load();
    Promise.all([getTestPricesFromServer(), getHealthPackagesFromServer()]).then(() => {
      load();
      setLoaded(true);
    });
    window.addEventListener(ARTH_EVENTS.TEST_PRICES_UPDATED, load);
    window.addEventListener(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED, load);
    return () => {
      window.removeEventListener(ARTH_EVENTS.TEST_PRICES_UPDATED, load);
      window.removeEventListener(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED, load);
    };
  }, []);

  // Sync cart state
  const refreshCart = useCallback(() => {
    const cart = getCart();
    setCartIds(new Set(cart.map(c => c.id)));
  }, []);

  useEffect(() => {
    refreshCart();
    window.addEventListener('storage', refreshCart);
    return () => window.removeEventListener('storage', refreshCart);
  }, [refreshCart]);

  // Search logic — matches name, category, admin keywords (and package contents)
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    if (activeTab === 'tests') {
      const filtered: SearchResult[] = allTests
        .filter((t: TestPrice) => matchesSearch({ name: t.name, category: t.category, keywords: t.keywords }, q))
        .slice(0, 8)
        .map((t: TestPrice) => ({
          id: t.id,
          name: t.name,
          price: t.price,
          category: t.category || 'Test',
          type: 'test' as const,
        }));
      setResults(filtered);
    } else {
      const filtered: SearchResult[] = allPackages
        .filter((p: HealthPackage) => matchesSearch({ name: p.name, keywords: p.keywords, includes: p.includes }, q))
        .slice(0, 8)
        .map((p: HealthPackage) => ({
          id: p.id,
          name: p.name,
          price: p.offerPrice,
          actualPrice: p.actualPrice,
          category: 'Health Checkup',
          type: 'checkup' as const,
          badge: p.badge,
          parameters: p.parameters,
        }));
      setResults(filtered);
    }
    setShowDropdown(true);
  }, [query, activeTab, allTests, allPackages]);

  // Close dropdown on outside click / touch (touchstart for iOS)
  useEffect(() => {
    function handleClickOutside(e: Event) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleAddToCart = (item: SearchResult, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!cartIds.has(item.id)) {
      addToCart({ id: item.id, name: item.name, price: item.price, category: item.category });
      refreshCart();
      setAddedId(item.id);
      setTimeout(() => setAddedId(null), 1500);
    }
  };

  const handleOpenItem = (item: SearchResult) => {
    setShowDropdown(false);
    router.push(item.type === 'test' ? `/tests?tab=tests&item=${encodeURIComponent(item.id)}` : `/tests?tab=packages&item=${encodeURIComponent(item.id)}`);
  };

  const handleTabChange = (tab: 'tests' | 'checkups') => {
    setActiveTab(tab);
    if (query.trim()) setShowDropdown(true);
  };

  const noItemsYet = loaded && (activeTab === 'tests' ? allTests.length === 0 : allPackages.length === 0);

  return (
    <section className="container-inner pb-5">
      <div
        ref={wrapperRef}
        className="bg-white rounded-2xl p-4 md:p-6 relative"
        style={{ boxShadow: '0 8px 40px rgba(26,63,219,0.10)', border: '1.5px solid #e8ecf8' }}
      >
        {/* Search Input */}
        <div className="search-bar flex items-center gap-2 md:gap-3 px-4 py-3 mb-4">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="#1a3fdb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => { if (query.trim()) setShowDropdown(true); }}
            placeholder={`Search for ${activeTab === 'tests' ? 'lab tests' : 'health checkups'}...`}
            className="flex-1 outline-none font-semibold text-[#0a0a0f] placeholder-[#b0b8d0] bg-transparent min-w-0"
            style={{ fontSize: '16px' }}
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); setShowDropdown(false); }}
              className="text-[#b0b8d0] hover:text-[#dc1c1c] flex-shrink-0 p-1 transition-colors"
              aria-label="Clear search"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </button>
          )}
        </div>

        {/* Tabs — Book Test / Book Packages */}
        <div className="flex gap-2 md:gap-3">
          <button
            onClick={() => handleTabChange('tests')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 md:py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'tests' ? 'text-white shadow-md' : 'text-[#5a6080] hover:text-[#1a3fdb]'
            }`}
            style={activeTab === 'tests'
              ? { background: 'linear-gradient(135deg, #1a3fdb, #0d2280)', boxShadow: '0 4px 14px rgba(26,63,219,0.35)' }
              : { background: '#f5f7ff', border: '1.5px solid #e8ecf8' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Book Test
          </button>
          <button
            onClick={() => handleTabChange('checkups')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 md:py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeTab === 'checkups' ? 'text-white shadow-md' : 'text-[#5a6080] hover:text-[#dc1c1c]'
            }`}
            style={activeTab === 'checkups'
              ? { background: 'linear-gradient(135deg, #dc1c1c, #a81212)', boxShadow: '0 4px 14px rgba(220,28,28,0.35)' }
              : { background: '#fff5f5', border: '1.5px solid #ffd0d0' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Book Packages
          </button>
        </div>

        {/* Search Results Dropdown */}
        {showDropdown && (
          <div
            className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl overflow-hidden z-50"
            style={{ boxShadow: '0 16px 48px rgba(26,63,219,0.15)', border: '1.5px solid #e8ecf8' }}
          >
            {results.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="mx-auto mb-3 opacity-30">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="#1a3fdb" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                {noItemsYet ? (
                  <>
                    <p className="text-sm font-semibold text-[#5a6080]">
                      {activeTab === 'tests' ? 'Tests' : 'Packages'} will be available soon
                    </p>
                    <p className="text-xs text-[#b0b8d0] mt-1">Please check back shortly or call us to book.</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-[#5a6080]">No results found for &quot;{query}&quot;</p>
                    <p className="text-xs text-[#b0b8d0] mt-1">Try a different keyword</p>
                  </>
                )}
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                <div className="px-4 py-2 border-b border-[#f0f4ff]">
                  <span className="text-xs font-bold text-[#8a8aaa] uppercase tracking-wide">
                    {results.length} result{results.length !== 1 ? 's' : ''} found
                  </span>
                </div>
                {results.map((item, idx) => {
                  const inCart = cartIds.has(item.id);
                  const justAdded = addedId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleOpenItem(item)}
                      className={`flex items-center gap-3 px-4 py-3 hover:bg-[#f5f7ff] transition-colors cursor-pointer ${
                        idx !== results.length - 1 ? 'border-b border-[#f5f7ff]' : ''
                      }`}
                    >
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: item.type === 'test' ? '#f0f4ff' : '#fff0f0' }}
                      >
                        {item.type === 'test' ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke="#1a3fdb" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="#dc1c1c" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold text-[#0a0a0f] truncate">{item.name}</p>
                          {item.badge && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: '#fff0f0', color: '#dc1c1c' }}>
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-[#8a8aaa]">{item.category}</span>
                          {item.parameters ? (
                            <span className="text-xs text-[#8a8aaa]">• {item.parameters} parameters</span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-sm font-bold text-[#1a3fdb]">₹{item.price}</p>
                          {item.actualPrice && item.actualPrice > item.price ? (
                            <p className="text-[10px] text-[#b0b8d0] line-through">₹{item.actualPrice}</p>
                          ) : null}
                        </div>
                        <button
                          onClick={(e) => handleAddToCart(item, e)}
                          disabled={inCart}
                          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 flex-shrink-0"
                          style={{
                            background: inCart || justAdded ? '#e8f5e9' : 'linear-gradient(135deg, #1a3fdb, #0d2280)',
                            boxShadow: inCart ? 'none' : '0 2px 8px rgba(26,63,219,0.3)',
                          }}
                          title={inCart ? 'Already in cart' : 'Add to cart'}
                          aria-label={inCart ? 'Already in cart' : 'Add to cart'}
                        >
                          {inCart || justAdded ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M5 13l4 4L19 7" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
