'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FloatingWhatsApp from '@/components/home/FloatingWhatsApp';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { getTestPrices, getHealthPackages, getTestPricesFromServer, getHealthPackagesFromServer, matchesSearch, ARTH_EVENTS, type TestPrice, type HealthPackage } from '@/lib/bookingStore';
import { addToCart, isInCart, getCartCount } from '@/lib/cartStore';

const categoryColors: Record<string, string> = {
  Hematology: 'bg-red-50 text-red-700 border-red-200',
  Haematology: 'bg-red-50 text-red-700 border-red-200',
  Biochemistry: 'bg-blue-50 text-blue-700 border-blue-200',
  Hormones: 'bg-purple-50 text-purple-700 border-purple-200',
  Serology: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  'Urine & Stool': 'bg-green-50 text-green-700 border-green-200',
  Cardiac: 'bg-pink-50 text-pink-700 border-pink-200',
  Pathology: 'bg-orange-50 text-orange-700 border-orange-200',
};

export default function TestsPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [packageQuery, setPackageQuery] = useState('');
  const [expandedPackage, setExpandedPackage] = useState<string | null>(null);
  const [expandedTest, setExpandedTest] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'tests' | 'packages'>('packages');
  const [adminTests, setAdminTests] = useState<TestPrice[]>([]);
  const [packages, setPackages] = useState<HealthPackage[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [addedItems, setAddedItems] = useState<Set<string>>(new Set());
  const [focusId, setFocusId] = useState<string | null>(null);
  const [pendingFocus, setPendingFocus] = useState<{ tab: 'tests' | 'packages'; id: string } | null>(null);

  // Deep links: /tests?tab=packages&item=<id>  or  /tests?q=diabetes
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      const item = params.get('item');
      const q = params.get('q');
      if (tab === 'tests' || tab === 'packages') setActiveTab(tab);
      if (q) {
        setSearchQuery(q);
        setPackageQuery(q);
      }
      if (item && (tab === 'tests' || tab === 'packages')) {
        setPendingFocus({ tab, id: item });
      }
    } catch {
      // ignore malformed URL
    }
  }, []);

  useEffect(() => {
    if (!pendingFocus) return;
    const list = pendingFocus.tab === 'tests' ? adminTests : packages;
    if (!list.some(x => x.id === pendingFocus.id)) return;
    setActiveTab(pendingFocus.tab);
    setActiveCategory('All');
    setSearchQuery('');
    setPackageQuery('');
    if (pendingFocus.tab === 'tests') setExpandedTest(pendingFocus.id);
    else setExpandedPackage(pendingFocus.id);
    setFocusId(pendingFocus.id);
    const t = setTimeout(() => {
      const el = document.getElementById(`item-${pendingFocus.id}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
    const clear = setTimeout(() => setFocusId(null), 4000);
    setPendingFocus(null);
    return () => { clearTimeout(t); clearTimeout(clear); };
  }, [pendingFocus, adminTests, packages]);

  useEffect(() => {
    function loadFromStore() {
      setAdminTests(getTestPrices());
      setPackages(getHealthPackages());
    }
    loadFromStore();
    Promise.all([getTestPricesFromServer(), getHealthPackagesFromServer()]).then(loadFromStore);
    window.addEventListener(ARTH_EVENTS.TEST_PRICES_UPDATED, loadFromStore);
    window.addEventListener(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED, loadFromStore);
    window.addEventListener('storage', loadFromStore);
    return () => {
      window.removeEventListener(ARTH_EVENTS.TEST_PRICES_UPDATED, loadFromStore);
      window.removeEventListener(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED, loadFromStore);
      window.removeEventListener('storage', loadFromStore);
    };
  }, []);

  useEffect(() => {
    setCartCount(getCartCount());
  }, []);

  const handleAddToCart = (id: string, name: string, price: number, category: string) => {
    addToCart({ id, name, price, category });
    setAddedItems(prev => new Set(prev).add(id));
    setCartCount(getCartCount());
  };

  const dynamicCategories = ['All', ...Array.from(new Set(adminTests.map(t => t.category || 'Other'))).sort()];

  const filteredTests = adminTests.filter(t => {
    const matchCat = activeCategory === 'All' || (t.category || 'Other') === activeCategory;
    const matchSearch = matchesSearch({ name: t.name, category: t.category, keywords: t.keywords }, searchQuery);
    return matchCat && matchSearch;
  });

  const filteredPackages = packages.filter(p => matchesSearch({ name: p.name, keywords: p.keywords, includes: p.includes }, packageQuery));

  return (
    <div className="font-manrope min-h-screen bg-white">
      <LoadingScreen minDuration={600} />
      <Navbar cartCount={cartCount} />
      <main>
        <div className="py-10" style={{ background: 'linear-gradient(135deg, #0d2d7a 0%, #1a56db 100%)' }}>
          <div className="container-inner">
            <div className="flex items-center gap-2 text-white/60 text-sm mb-3">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <span className="text-white">Tests &amp; Packages</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">Tests &amp; Health Packages</h1>
            <p className="text-white/70 text-base">{adminTests.length} diagnostic tests · {packages.length} health packages · Home collection available</p>
          </div>
        </div>

        <div className="container-inner py-8">
          <div className="inline-flex bg-grey-5 rounded-r3 p-1 mb-8">
            <button
              onClick={() => setActiveTab('packages')}
              className={`px-6 py-2.5 rounded-r2 text-sm font-bold transition-all ${activeTab === 'packages' ? 'bg-white shadow-level3 text-grey-160' : 'text-grey-60 hover:text-grey-100'}`}
            >
              Health Packages
            </button>
            <button
              onClick={() => setActiveTab('tests')}
              className={`px-6 py-2.5 rounded-r2 text-sm font-bold transition-all ${activeTab === 'tests' ? 'bg-white shadow-level3 text-grey-160' : 'text-grey-60 hover:text-grey-100'}`}
            >
              Individual Tests
            </button>
          </div>

          {activeTab === 'packages' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-grey-160">Health Packages</h2>
                  <p className="text-sm text-grey-60 mt-0.5">Comprehensive check-ups at unbeatable prices</p>
                </div>
                <span className="text-sm text-grey-60 font-medium">{filteredPackages.length} packages available</span>
              </div>
              <div className="relative mb-6">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-grey-40" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <input
                  type="text"
                  placeholder="Search packages (e.g. diabetes, thyroid, full body)..."
                  value={packageQuery}
                  onChange={e => setPackageQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-grey-20 rounded-r3 font-medium focus:outline-none focus:border-blue-600 transition-colors"
                  style={{ fontSize: '16px' }}
                />
              </div>
              {packages.length === 0 && (
                <div className="text-center py-16 text-sm text-grey-60 font-medium">No health packages available right now. Please check back soon.</div>
              )}
              {packages.length > 0 && filteredPackages.length === 0 && (
                <div className="text-center py-12 text-sm text-grey-60 font-medium">No packages match &quot;{packageQuery}&quot;.</div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredPackages.map(pkg => {
                  const discount = pkg.actualPrice > 0 ? Math.round(((pkg.actualPrice - pkg.offerPrice) / pkg.actualPrice) * 100) : 0;
                  const includes = pkg.includes ?? [];
                  const popular = !!pkg.badge;
                  return (
                    <div key={pkg.id} id={`item-${pkg.id}`} className={`border rounded-r4 overflow-hidden shadow-level2 hover:shadow-level5 transition-all duration-200 ${focusId === pkg.id ? 'ring-4 ring-red-300 border-red-400' : popular ? 'border-blue-400 ring-2 ring-blue-100' : 'border-grey-10'}`}>
                      <div className="p-5" style={{ background: popular ? 'linear-gradient(135deg, #0d2d7a 0%, #1a56db 100%)' : 'linear-gradient(135deg, #f8f9ff 0%, #eef2ff 100%)' }}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            {pkg.badge && (
                              <span className="inline-block text-white text-xs font-bold px-2.5 py-0.5 rounded-full mb-2" style={{ background: popular ? '#e02424' : '#1a56db' }}>
                                {pkg.badge}
                              </span>
                            )}
                            <h3 className={`font-extrabold text-base leading-snug ${popular ? 'text-white' : 'text-grey-160'}`}>{pkg.name}</h3>
                            <p className={`text-sm mt-1 font-semibold ${popular ? 'text-white/70' : 'text-grey-60'}`}>{pkg.parameters} Parameters Included</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className={`text-2xl font-extrabold ${popular ? 'text-white' : 'text-grey-160'}`}>₹{pkg.offerPrice.toLocaleString('en-IN')}</div>
                            <div className={`text-xs line-through mt-0.5 ${popular ? 'text-white/50' : 'text-grey-40'}`}>MRP ₹{pkg.actualPrice.toLocaleString('en-IN')}</div>
                            <div className="inline-block text-white text-xs font-bold px-2 py-0.5 rounded-full mt-1" style={{ background: popular ? 'rgba(255,255,255,0.25)' : '#e02424' }}>
                              {discount}% OFF
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-5 bg-white">
                        {includes.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {includes.slice(0, 6).map((item, i) => (
                              <span key={i} className="text-xs font-medium px-2 py-0.5 rounded-full border" style={{ background: '#e1eaff', color: '#1240a8', borderColor: '#c3d4ff' }}>{item}</span>
                            ))}
                            {includes.length > 6 && (
                              <button onClick={() => setExpandedPackage(expandedPackage === pkg.id ? null : pkg.id)} className="text-xs font-bold hover:underline transition-colors" style={{ color: '#1a56db' }}>
                                {expandedPackage === pkg.id ? '▲ Show less' : `+${includes.length - 6} more`}
                              </button>
                            )}
                          </div>
                        )}
                        {expandedPackage === pkg.id && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {includes.slice(6).map((item, i) => (
                              <span key={i} className="text-xs font-medium px-2 py-0.5 rounded-full border" style={{ background: '#e1eaff', color: '#1240a8', borderColor: '#c3d4ff' }}>{item}</span>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center gap-3">
                          {addedItems.has(pkg.id) || isInCart(pkg.id) ? (
                            <Link href="/checkout" className="flex-1 text-center py-2.5 text-sm font-bold rounded-r2 block transition-all flex items-center justify-center gap-1.5" style={{ background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', color: 'white' }}>
                              Added — Go to Cart
                            </Link>
                          ) : (
                            <button onClick={() => handleAddToCart(pkg.id, pkg.name, pkg.offerPrice, 'Health Package')} className="flex-1 py-2.5 text-sm font-bold rounded-r2 transition-all flex items-center justify-center gap-1.5" style={{ background: 'linear-gradient(135deg, #1a3fdb 0%, #0d2280 100%)', color: 'white' }}>
                              Add to Cart
                            </button>
                          )}
                          <Link href="/checkout" onClick={() => { if (!isInCart(pkg.id)) handleAddToCart(pkg.id, pkg.name, pkg.offerPrice, 'Health Package'); }} className="flex items-center gap-1.5 px-3 py-2.5 rounded-r2 text-sm font-bold transition-all" style={{ background: 'linear-gradient(135deg, #dc1c1c 0%, #b91c1c 100%)', color: 'white' }} title="Book Now">
                            Book
                          </Link>
                          <a href="tel:7777873333" className="flex items-center gap-1.5 px-3 py-2.5 border border-grey-20 rounded-r2 text-sm font-semibold text-grey-100 hover:border-blue-600 hover:text-blue-600 transition-colors">
                            Call
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'tests' && (
            <div>
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-grey-40" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search tests by name or keyword (e.g. diabetes)..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-grey-20 rounded-r3 font-medium focus:outline-none focus:border-blue-600 transition-colors"
                    style={{ fontSize: '16px' }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-6">
                {dynamicCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${activeCategory === cat ? 'text-white border-blue-600' : 'bg-white text-grey-80 border-grey-20 hover:border-blue-600 hover:text-blue-600'}`}
                    style={activeCategory === cat ? { background: '#1a56db' } : {}}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-grey-60 font-medium">{filteredTests.length} tests found</p>
              </div>
              {adminTests.length === 0 && (
                <div className="text-center py-16 text-sm text-grey-60 font-medium">No tests available right now. Please check back soon.</div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredTests.map(test => (
                  <div key={test.id} id={`item-${test.id}`} className={`border rounded-r3 hover:border-blue-400 hover:shadow-level3 transition-all group overflow-hidden ${focusId === test.id ? 'ring-4 ring-red-300 border-red-400' : 'border-grey-10'}`}>
                    <div className="flex items-center justify-between p-4 cursor-pointer" onClick={() => setExpandedTest(expandedTest === test.id ? null : test.id)}>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-grey-160 leading-snug">{test.name}</p>
                        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full border mt-1 ${categoryColors[test.category] || 'bg-grey-5 text-grey-60 border-grey-20'}`}>
                          {test.category || 'Other'}
                        </span>
                      </div>
                      <div className="text-right ml-3 flex-shrink-0">
                        <div className="text-base font-extrabold text-grey-160">₹{test.price}</div>
                        <button className="text-xs text-grey-60 hover:text-grey-160 transition-colors mt-1">{expandedTest === test.id ? '▲' : '▼'}</button>
                      </div>
                    </div>
                    {expandedTest === test.id && (
                      <div className="px-4 pb-3 border-t border-grey-5">
                        <p className="text-xs text-grey-80 mt-3 leading-relaxed">Report time: {test.reportTime || '6 hours'}</p>
                      </div>
                    )}
                    <div className="px-4 pb-4 pt-2 border-t border-grey-5">
                      {addedItems.has(test.id) || isInCart(test.id) ? (
                        <Link href="/checkout" className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                          Added to Cart — Proceed to Checkout
                        </Link>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => handleAddToCart(test.id, test.name, test.price, test.category)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, #1a3fdb 0%, #0d2280 100%)', color: 'white' }}>
                            Add to Cart
                          </button>
                          <Link href="/checkout" onClick={() => handleAddToCart(test.id, test.name, test.price, test.category)} className="flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-bold transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, #dc1c1c 0%, #b91c1c 100%)', color: 'white' }} title="Book Now">
                            Book
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
