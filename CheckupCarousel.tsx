'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getHealthPackages, getHealthPackagesFromServer, ARTH_EVENTS, type HealthPackage } from '@/lib/bookingStore';
import { addToCart, isInCart, CartItem } from '@/lib/cartStore';

interface CheckupCarouselProps {
  cartItems: string[];
  onAddToCart: (name: string, price?: number, category?: string) => void;
}

export default function CheckupCarousel({ cartItems, onAddToCart }: CheckupCarouselProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [packages, setPackages] = useState<HealthPackage[]>([]);
  const [localCartIds, setLocalCartIds] = useState<string[]>([]);

  const refreshCart = () => {
    if (typeof window !== 'undefined') {
      const { getCart } = require('@/lib/cartStore');
      const cart: CartItem[] = getCart();
      setLocalCartIds(cart.map((c: CartItem) => c.id));
    }
  };

  const loadPackages = () => {
    setPackages(getHealthPackages());
  };

  useEffect(() => {
    getHealthPackagesFromServer().then(() => loadPackages());
    refreshCart();
    window.addEventListener(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED, loadPackages);
    window.addEventListener('storage', refreshCart);
    return () => {
      window.removeEventListener(ARTH_EVENTS.HEALTH_PACKAGES_UPDATED, loadPackages);
      window.removeEventListener('storage', refreshCart);
    };
  }, []);

  const handleBookNow = (item: HealthPackage) => {
    const id = item.id;
    if (!isInCart(id)) {
      addToCart({
        id,
        name: item.name,
        price: item.offerPrice,
        category: 'Health Package',
      });
    }
    refreshCart();
    onAddToCart(item.name, item.offerPrice, 'Health Package');
    router.push('/checkout');
  };

  const visibleCount = 3;
  const maxIndex = Math.max(0, packages.length - visibleCount + 1);

  const scrollTo = (index: number) => {
    const clamped = Math.max(0, Math.min(index, maxIndex));
    setCurrentIndex(clamped);
    if (containerRef.current) {
      const cardWidth = containerRef.current.scrollWidth / packages.length;
      containerRef.current.scrollTo({ left: clamped * cardWidth, behavior: 'smooth' });
    }
  };

  return (
    <section id="checkups" className="py-8 md:py-10" style={{ background: '#f8f9ff' }}>
      <div className="container-inner">
        <div className="flex items-center justify-between mb-5 md:mb-6">
          <div>
            <div className="section-badge-red mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dc1c1c]" />
              Health Packages
            </div>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-[#0a0a0f]">
              Health Packages
            </h2>
            <p className="text-xs md:text-sm text-[#8a8aaa] mt-1 font-medium">Up to 56% off on comprehensive check-ups</p>
          </div>
          <div className="flex gap-2">
            {[
              { dir: 'prev', path: 'M15 18l-6-6 6-6', disabled: currentIndex === 0, action: () => scrollTo(currentIndex - 1) },
              { dir: 'next', path: 'M9 18l6-6-6-6', disabled: currentIndex >= maxIndex, action: () => scrollTo(currentIndex + 1) },
            ].map(btn => (
              <button key={btn.dir} onClick={btn.action} disabled={btn.disabled}
                className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: btn.disabled ? '#fff5f5' : '#dc1c1c', border: '1.5px solid #ffd0d0' }}
                aria-label={btn.dir}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d={btn.path} stroke={btn.disabled ? '#dc1c1c' : 'white'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            ))}
          </div>
        </div>

        <div ref={containerRef}
          className="flex gap-3 md:gap-4 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}>
          {packages.map((item) => {
            const inCart = localCartIds.includes(item.id);
            const discountPercent = item.actualPrice > 0
              ? Math.round(((item.actualPrice - item.offerPrice) / item.actualPrice) * 100)
              : 0;
            return (
              <div key={item.id} className="test-card flex-shrink-0 w-[78vw] max-w-[300px] sm:w-72 md:w-80 lg:w-[22rem]"
                style={{ scrollSnapAlign: 'start' }}>
                <div className="p-4 relative" style={{ background: 'linear-gradient(135deg, #2d0808 0%, #a81212 60%, #dc1c1c 100%)', borderRadius: '14px 14px 0 0' }}>
                  {item.badge && (
                    <span className="absolute top-3 right-3 text-[10px] font-black px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}>
                      {item.badge}
                    </span>
                  )}
                  <h3 className="text-sm font-bold text-white pr-16 leading-snug mb-3">{item.name}</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white/50 text-xs line-through">₹{item.actualPrice.toLocaleString('en-IN')}</span>
                    <span className="text-white text-xl font-black">₹{item.offerPrice.toLocaleString('en-IN')}</span>
                    {discountPercent > 0 && (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                        {discountPercent}% Off
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-4" style={{ background: 'white', borderRadius: '0 0 14px 14px', border: '1.5px solid #e8ecf8', borderTop: 'none' }}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1.5 text-xs">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke="#8a8aaa" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span className="font-bold text-[#0a0a0f]">{item.parameters} params</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#8a8aaa" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <span className="font-bold text-[#0a0a0f]">{item.reportTime}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/tests?tab=packages&item=${encodeURIComponent(item.id)}`}
                      className="flex-1 text-xs font-bold py-2.5 rounded-lg text-center transition-all hover:scale-105"
                      style={{ border: '1.5px solid #ffd0d0', color: '#dc1c1c', background: '#fff5f5' }}>
                      View Details
                    </Link>
                    <button
                      onClick={() => handleBookNow(item)}
                      className="flex-1 text-xs font-bold py-2.5 rounded-lg text-center transition-all hover:scale-105 text-white"
                      style={{ background: inCart ? '#16a34a' : 'linear-gradient(135deg, #dc1c1c, #a81212)', boxShadow: inCart ? '0 2px 8px rgba(22,163,74,0.3)' : '0 2px 8px rgba(220,28,28,0.3)' }}>
                      {inCart ? '✓ Added — Checkout' : 'Book Now'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          <Link href="/tests"
            className="flex-shrink-0 w-28 md:w-36 flex flex-col items-center justify-center gap-3 rounded-2xl cursor-pointer transition-all p-4"
            style={{ scrollSnapAlign: 'start', background: '#fff5f5', border: '1.5px dashed #ffd0d0' }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #dc1c1c, #a81212)' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-xs font-black text-[#dc1c1c] text-center">VIEW ALL</span>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          {packages.map((_, i) => (
            <button key={i} onClick={() => scrollTo(i)}
              className="h-1.5 rounded-full transition-all duration-300"
              style={i === currentIndex ? { width: '24px', background: '#dc1c1c' } : { width: '8px', background: '#ffd0d0' }}
              aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
