'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getPromoBar, getPromoBarFromServer, PROMO_EVENT, getHealthPackages, type PromoBarInfo, DEFAULT_PROMO_BAR } from '@/lib/bookingStore';
import { addToCart } from '@/lib/cartStore';

export default function PromoBar() {
  const router = useRouter();
  const [promo, setPromo] = useState<PromoBarInfo>(DEFAULT_PROMO_BAR);

  useEffect(() => {
    const load = () => setPromo(getPromoBar());
    load();
    getPromoBarFromServer().then(setPromo);
    window.addEventListener(PROMO_EVENT, load);
    return () => window.removeEventListener(PROMO_EVENT, load);
  }, []);

  const handleBook = () => {
    if (promo.packageId) {
      const pkg = getHealthPackages().find(p => p.id === promo.packageId);
      if (pkg) {
        addToCart({ id: pkg.id, name: pkg.name, price: pkg.offerPrice, category: 'Health Package' });
      }
    }
    router.push(promo.packageId ? '/checkout' : '/tests');
  };

  if (!promo.enabled || !promo.title) return null;

  return (
    <div className="promo-bar py-2.5 px-3 md:px-4">
      <div className="container-inner flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        <div className="flex items-center gap-1.5">
          <span className="text-white/60 text-[10px] md:text-xs font-bold tracking-widest uppercase">{promo.title}</span>
          {promo.details && (
            <>
              <span className="hidden sm:inline text-white/40 text-xs">·</span>
              <span className="hidden sm:inline text-white/60 text-xs font-semibold">{promo.details}</span>
            </>
          )}
        </div>
        {(promo.offerPrice || promo.actualPrice || promo.discountText) && (
          <div className="flex items-center gap-2">
            {promo.offerPrice && <span className="font-black text-sm md:text-base text-white">₹{promo.offerPrice}</span>}
            {promo.actualPrice && <span className="text-white/40 text-xs line-through">₹{promo.actualPrice}</span>}
            {promo.discountText && (
              <span className="text-white/60 text-xs font-bold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(220,28,28,0.4)', border: '1px solid rgba(220,28,28,0.5)' }}>
                {promo.discountText}
              </span>
            )}
          </div>
        )}
        <div className="flex items-center gap-2">
          <a href="tel:9008928338"
            className="text-white/80 text-xs font-bold hover:text-white transition-colors hidden md:flex items-center gap-1">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
              <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            9008928338
          </a>
          <button type="button" onClick={handleBook}
            className="text-white text-xs font-black px-4 py-1.5 rounded-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #dc1c1c, #a81212)', boxShadow: '0 2px 8px rgba(220,28,28,0.4)' }}>
            {promo.buttonText} →
          </button>
        </div>
      </div>
    </div>
  );
}
