'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { getTestPrices, getTestPricesFromServer, ARTH_EVENTS, type TestPrice } from '@/lib/bookingStore';
import { addToCart, removeFromCart, isInCart, CartItem } from '@/lib/cartStore';

interface TestsCarouselProps {
  cartItems: string[];
  onAddToCart: (name: string, price?: number, category?: string) => void;
}

// Carousel test IDs that map to bookingStore test names
const CAROUSEL_TEST_IDS = ['t1', 't54', 't25', 't65', 't66', 't27', 't26', 't19', 't70'];

export default function TestsCarousel({ cartItems, onAddToCart }: TestsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayTests, setDisplayTests] = useState<TestPrice[]>([]);
  const [localCartIds, setLocalCartIds] = useState<string[]>([]);

  const refreshCart = () => {
    if (typeof window !== 'undefined') {
      const { getCart } = require('@/lib/cartStore');
      const cart: CartItem[] = getCart();
      setLocalCartIds(cart.map((c: CartItem) => c.id));
    }
  };

  const loadTests = () => {
    const allPrices = getTestPrices();
    const carouselTests = CAROUSEL_TEST_IDS
      .map(id => allPrices.find(t => t.id === id))
      .filter((t): t is TestPrice => !!t);
    // Admin-added tests (not in the default ID set) are appended so they show up on every device
    const extras = allPrices.filter(t => !CAROUSEL_TEST_IDS.includes(t.id) && t.popular).slice(0, 6);
    const combined = [...carouselTests, ...extras];
    setDisplayTests(combined.length >= 3 ? combined : allPrices.slice(0, 9));
  };

  useEffect(() => {
    getTestPricesFromServer().then(() => loadTests());
    refreshCart();
    window.addEventListener(ARTH_EVENTS.TEST_PRICES_UPDATED, loadTests);
    window.addEventListener('storage', refreshCart);
    return () => {
      window.removeEventListener(ARTH_EVENTS.TEST_PRICES_UPDATED, loadTests);
      window.removeEventListener('storage', refreshCart);
    };
  }, []);

  const handleBookNow = (item: TestPrice) => {
    const id = item.id;
    if (isInCart(id)) {
      removeFromCart(id);
    } else {
      const cartItem: CartItem = {
        id,
        name: item.name,
        price: item.price,
        category: item.category,
      };
      addToCart(cartItem);
    }
    refreshCart();
    onAddToCart(item.name, item.price, item.category);
  };

  const visibleCount = 3;
  const maxIndex = Math.max(0, displayTests.length - visibleCount);

  const scrollTo = (index: number) => {
    const clamped = Math.max(0, Math.min(index, maxIndex));
    setCurrentIndex(clamped);
    if (containerRef.current) {
      const cardWidth = containerRef.current.scrollWidth / displayTests.length;
      containerRef.current.scrollTo({ left: clamped * cardWidth, behavior: 'smooth' });
    }
  };

  const popularIds = new Set(['t1', 't54', 't19']);

  return (
    <section id="tests" className="py-8 md:py-10 bg-white">
      <div className="container-inner">
        <div className="flex items-center justify-between mb-5 md:mb-6">
          <div>
            <div className="section-badge-blue mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
              Lab Tests
            </div>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-[#0a0a0f]">
              Most Booked Tests
            </h2>
            <p className="text-xs md:text-sm text-[#8a8aaa] mt-1 font-medium">Transparent pricing · No hidden charges</p>
          </div>
          <div className="flex gap-2">
            {[
              { dir: 'prev', path: 'M15 18l-6-6 6-6', disabled: currentIndex === 0, action: () => scrollTo(currentIndex - 1) },
              { dir: 'next', path: 'M9 18l6-6-6-6', disabled: currentIndex >= maxIndex, action: () => scrollTo(currentIndex + 1) },
            ].map(btn => (
              <button key={btn.dir} onClick={btn.action} disabled={btn.disabled}
                className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: btn.disabled ? '#f5f7ff' : '#1a3fdb', border: '1.5px solid #dce6ff' }}
                aria-label={btn.dir}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d={btn.path} stroke={btn.disabled ? '#1a3fdb' : 'white'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            ))}
          </div>
        </div>

        <div ref={containerRef}
          className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}>
          {displayTests.map((item) => {
            const inCart = localCartIds.includes(item.id);
            const isPopular = popularIds.has(item.id) || item.popular;
            const reportTime = item.reportTime || '6 hours';
            return (
              <div key={item.id} className="test-card flex-shrink-0 w-[74vw] max-w-[280px] sm:w-64 md:w-72 lg:w-80"
                style={{ scrollSnapAlign: 'start' }}>
                <div className="p-4 relative" style={{ background: 'linear-gradient(135deg, #050d2e 0%, #0d2280 100%)', borderRadius: '14px 14px 0 0' }}>
                  {isPopular && (
                    <span className="absolute top-3 right-3 text-[10px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(220,28,28,0.85)', color: 'white' }}>
                      Popular
                    </span>
                  )}
                  <span className="inline-block text-white/50 text-[10px] font-bold tracking-wider uppercase mb-1.5">{item.category}</span>
                  <h3 className="text-sm font-bold text-white pr-14 leading-snug mb-3">{item.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-white text-xl font-black">₹{item.price}</span>
                    <span className="text-white/40 text-xs font-medium">· Cash only</span>
                  </div>
                </div>
                <div className="p-4" style={{ background: 'white', borderRadius: '0 0 14px 14px', border: '1.5px solid #e8ecf8', borderTop: 'none' }}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1.5 text-xs text-[#5a6080]">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#8a8aaa" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span className="font-semibold text-[#0a0a0f]">{reportTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#5a6080]">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" stroke="#8a8aaa" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span className="font-semibold text-[#0a0a0f]">Home collect</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href="/tests"
                      className="flex-1 text-xs font-bold py-2.5 rounded-lg text-center transition-all hover:scale-105"
                      style={{ border: '1.5px solid #e8ecf8', color: '#1a3fdb', background: '#f5f7ff' }}>
                      Details
                    </Link>
                    <button
                      onClick={() => handleBookNow(item)}
                      className="flex-1 text-xs font-bold py-2.5 rounded-lg text-center transition-all hover:scale-105 text-white"
                      style={{ background: inCart ? '#16a34a' : 'linear-gradient(135deg, #1a3fdb, #0d2280)', boxShadow: inCart ? '0 2px 8px rgba(22,163,74,0.3)' : '0 2px 8px rgba(26,63,219,0.3)' }}>
                      {inCart ? '✓ Added' : 'Book Now'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <Link href="/tests"
            className="flex-shrink-0 w-28 md:w-36 flex flex-col items-center justify-center gap-3 rounded-2xl cursor-pointer transition-all p-4"
            style={{ scrollSnapAlign: 'start', background: '#f5f7ff', border: '1.5px dashed #dce6ff' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#1a3fdb'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#dce6ff'; }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #1a3fdb, #0d2280)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-xs font-black text-[#1a3fdb] text-center">VIEW ALL</span>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          {displayTests.slice(0, Math.max(1, displayTests.length - visibleCount + 1)).map((_, i) => (
            <button key={i} onClick={() => scrollTo(i)}
              className="h-1.5 rounded-full transition-all duration-300"
              style={i === currentIndex ? { width: '24px', background: '#1a3fdb' } : { width: '8px', background: '#dce6ff' }}
              aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
