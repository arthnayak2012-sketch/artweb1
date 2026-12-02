'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';

interface Banner {
  id: string;
  title: string;
  imageData: string;
  fileName: string;
  fileType: string;
  durationValue: number;
  durationUnit: 'hours' | 'days';
  expiresAt: string;
  uploadedAt: string;
}

export default function BannerCarousel() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [current, setCurrent] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/banners', { cache: 'no-store' });
      if (res.ok) {
        const data: Banner[] = await res.json();
        setBanners(data);
      }
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    refresh().then(() => setLoaded(true));
    const interval = setInterval(refresh, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refresh]);

  // Auto-slide every 30 seconds
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent(prev => (prev + 1) % banners.length);
    }, 30000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    setCurrent(0);
  }, [banners.length]);

  // Lock body scroll when fullscreen
  useEffect(() => {
    if (fullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setRotation(0);
    }
    return () => { document.body.style.overflow = ''; };
  }, [fullscreen]);

  // Keyboard support for fullscreen
  useEffect(() => {
    if (!fullscreen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
      if (e.key === 'ArrowRight') setCurrent(p => (p + 1) % banners.length);
      if (e.key === 'ArrowLeft') setCurrent(p => (p - 1 + banners.length) % banners.length);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [fullscreen, banners.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) setCurrent(p => (p + 1) % banners.length);
      else setCurrent(p => (p - 1 + banners.length) % banners.length);
    }
    touchStartX.current = null;
  };

  if (!loaded) return null;

  if (banners.length === 0) {
    return (
      <section className="w-full px-3 sm:px-4 py-3 md:py-4">
        <div className="rounded-2xl flex items-center justify-center gap-3 py-8 px-4"
          style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', border: '2px dashed #cbd5e1' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-gray-300 flex-shrink-0">
            <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <p className="text-sm font-semibold text-gray-400">No banner available for now</p>
        </div>
      </section>
    );
  }

  const banner = banners[current];

  return (
    <>
      {/* ── Banner Carousel ── */}
      <section className="w-full px-3 sm:px-4 py-3 md:py-5">
        <div
          className="relative overflow-hidden rounded-2xl cursor-pointer"
          style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setFullscreen(true)}
          title="Click to view full screen"
        >
          {/* Banner image — tall ratio for eye-catching display */}
          <div className="relative w-full" style={{ paddingBottom: 'clamp(40%, 52%, 60%)' }}>
            <img
              key={banner.id}
              src={banner.imageData}
              alt={banner.title}
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
            />
            {/* Fullscreen hint */}
            <div className="absolute top-3 left-3 bg-black/30 rounded-lg px-2 py-1 flex items-center gap-1 opacity-70">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-white text-xs font-bold">Full Screen</span>
            </div>
            {/* Gradient overlay for title */}
            {banner.title && (
              <div className="absolute bottom-0 left-0 right-0 px-5 py-5"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 100%)' }}>
                <p className="text-white text-sm sm:text-lg font-bold truncate">{banner.title}</p>
              </div>
            )}
          </div>

          {/* Dots navigation */}
          {banners.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {banners.map((_, i) => (
                <button key={i}
                  onClick={e => { e.stopPropagation(); setCurrent(i); }}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === current ? '28px' : '9px',
                    height: '9px',
                    background: i === current ? 'white' : 'rgba(255,255,255,0.5)',
                  }}
                  aria-label={`Banner ${i + 1}`} />
              ))}
            </div>
          )}

          {/* Prev / Next arrows */}
          {banners.length > 1 && (
            <>
              <button
                onClick={e => { e.stopPropagation(); setCurrent(p => (p - 1 + banners.length) % banners.length); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 flex items-center justify-center transition-colors"
                aria-label="Previous banner">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button
                onClick={e => { e.stopPropagation(); setCurrent(p => (p + 1) % banners.length); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 hover:bg-black/55 flex items-center justify-center transition-colors"
                aria-label="Next banner">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </>
          )}

          {/* Counter */}
          {banners.length > 1 && (
            <div className="absolute top-3 right-4 text-white/90 text-xs font-bold bg-black/30 px-2.5 py-1 rounded-full">
              {current + 1}/{banners.length}
            </div>
          )}
        </div>

        {/* Booking buttons */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
          <Link
            href="/tests?tab=tests"
            className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #1a3fdb, #0d2280)', boxShadow: '0 4px 14px rgba(26,63,219,0.3)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Book Test
          </Link>
          <Link
            href="/tests?tab=packages"
            className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
            style={{ background: 'linear-gradient(135deg, #dc1c1c, #a81212)', boxShadow: '0 4px 14px rgba(220,28,28,0.3)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Book Packages
          </Link>
        </div>
      </section>

      {/* ── Fullscreen Lightbox ── */}
      {fullscreen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.95)' }}
          onClick={() => setFullscreen(false)}
        >
          {/* Image container */}
          <div
            className="relative flex items-center justify-center w-full h-full"
            onClick={e => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={banners[current].imageData}
              alt={banners[current].title}
              style={{
                maxWidth: '100vw',
                maxHeight: '100vh',
                objectFit: 'contain',
                transform: `rotate(${rotation}deg)`,
                transition: 'transform 0.3s ease',
              }}
            />

            {/* Title */}
            {banners[current].title && (
              <div className="absolute bottom-16 left-0 right-0 text-center px-4">
                <p className="text-white text-base sm:text-xl font-bold drop-shadow-lg">{banners[current].title}</p>
              </div>
            )}
          </div>

          {/* Controls bar */}
          <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3"
            style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)' }}>
            <div className="flex items-center gap-2">
              {/* Rotate left */}
              <button
                onClick={() => setRotation(r => r - 90)}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
                title="Rotate left">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12a9 9 0 109-9H3m0 0l3-3m-3 3l3 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {/* Rotate right */}
              <button
                onClick={() => setRotation(r => r + 90)}
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
                title="Rotate right">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M21 12a9 9 0 11-9-9h9m0 0l-3-3m3 3l-3 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Counter */}
            {banners.length > 1 && (
              <span className="text-white/80 text-sm font-bold">{current + 1} / {banners.length}</span>
            )}

            {/* Close */}
            <button
              onClick={() => setFullscreen(false)}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
              title="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M6 18L18 6M6 6l12 12" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>

          {/* Prev / Next in fullscreen */}
          {banners.length > 1 && (
            <>
              <button
                onClick={() => setCurrent(p => (p - 1 + banners.length) % banners.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
                aria-label="Previous">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button
                onClick={() => setCurrent(p => (p + 1) % banners.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 hover:bg-white/30 flex items-center justify-center transition-colors"
                aria-label="Next">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </>
          )}

          {/* Dot indicators */}
          {banners.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {banners.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === current ? '28px' : '9px',
                    height: '9px',
                    background: i === current ? 'white' : 'rgba(255,255,255,0.4)',
                  }}
                  aria-label={`Banner ${i + 1}`} />
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
