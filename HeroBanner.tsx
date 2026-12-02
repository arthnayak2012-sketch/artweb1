'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// Tiny base64 blur placeholder (1x1 blue pixel) — prevents layout shift and signals LCP image
const BLUR_PLACEHOLDER =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AJQAB/9k=';

const banners = [
  {
    id: 1,
    tag: "KARWAR\'S FIRST AUTOMATED LAB",
    title: 'First. Best. Always.',
    subtitle: 'Your trusted diagnostic partner in Karwar, Karnataka — precision diagnostics since 2012.',
    stats: [
      { value: '72+', label: 'Tests' },
      { value: '4.4★', label: 'JustDial' },
      { value: '₹40', label: 'Starting' },
    ],
    cta: 'Book Home Collection',
    ctaHref: '/checkout',
    secondaryCta: 'View Tests',
    secondaryHref: '/tests',
    accent: 'blue',
    image: '/assets/images/IMG-20260801-WA0008-1787064900158.jpg',
    imageAlt: 'ARTH Medical Centre building exterior in Brahmangalli, Karwar',
  },
  {
    id: 2,
    tag: 'FEVER PANEL — ₹1750',
    title: 'Fever? Get answers fast.',
    subtitle: 'Comprehensive Fever Profile — Malaria, Typhoid, Dengue & more in one panel.',
    stats: [
      { value: 'Same Day', label: 'Results' },
      { value: '5+', label: 'Markers' },
      { value: 'COD', label: 'Payment' },
    ],
    cta: 'Book Fever Profile',
    ctaHref: '/checkout',
    secondaryCta: 'See Details',
    secondaryHref: '/tests',
    accent: 'red',
    image: '/assets/images/IMG-20260801-WA0009-1787064929322.jpg',
    imageAlt: 'Blood sample collection for fever profile diagnostic test',
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(true);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % banners.length);
        setAnimating(false);
      }, 200);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (i: number) => {
    if (i === current) return;
    setAnimating(true);
    setTimeout(() => { setCurrent(i); setAnimating(false); }, 200);
  };

  const banner = banners[current];
  const isRed = banner.accent === 'red';

  return (
    <section className="container-inner py-3 md:py-5">
      <div className="hero-banner relative overflow-hidden"
        style={{
          background: isRed
            ? 'linear-gradient(135deg, #0a0a0f 0%, #1a0505 50%, #2d0808 100%)'
            : 'linear-gradient(135deg, #050d2e 0%, #0d2280 50%, #1a3fdb 100%)',
          minHeight: '260px',
        }}>

        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-48 md:w-96 h-48 md:h-96 rounded-full opacity-10"
            style={{ background: isRed ? '#dc1c1c' : '#3b5ef5', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-36 md:w-72 h-36 md:h-72 rounded-full opacity-8"
            style={{ background: isRed ? '#ff4444' : '#1a3fdb', transform: 'translate(-30%, 30%)' }} />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }} />
        </div>

        <div className={`relative z-10 flex items-center min-h-[260px] md:min-h-[380px] transition-opacity duration-200 ${animating ? 'opacity-0' : 'opacity-100'}`}>
          {/* Text Content */}
          <div className="flex-1 p-4 sm:p-7 md:p-10 md:pr-4 min-w-0">
            {/* Tag pill */}
            <div className="inline-flex items-center gap-1.5 text-white text-[9px] md:text-xs font-black px-2.5 py-1 rounded-full mb-3"
              style={{ background: isRed ? 'rgba(220,28,28,0.8)' : 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse flex-shrink-0" />
              <span className="truncate max-w-[160px] sm:max-w-none">{banner.tag}</span>
            </div>

            {/* Headline */}
            <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white mb-1.5 md:mb-3 leading-tight">
              {banner.title}
            </h1>
            <p className="text-[11px] sm:text-sm md:text-base font-medium text-white/70 mb-3 md:mb-6 max-w-[200px] sm:max-w-xs md:max-w-sm lg:max-w-md leading-relaxed">
              {banner.subtitle}
            </p>

            {/* Stats row */}
            <div className="flex gap-3 md:gap-6 mb-4 md:mb-7">
              {banner.stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-sm md:text-xl font-black text-white">{stat.value}</div>
                  <div className="text-[9px] md:text-xs text-white/50 font-semibold mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-2 md:gap-3">
              <Link href={banner.ctaHref}
                className="inline-flex items-center gap-1.5 px-3 md:px-6 py-2 md:py-3 text-[11px] md:text-sm font-bold rounded-lg text-white transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  background: isRed ? 'linear-gradient(135deg, #dc1c1c, #a81212)' : 'white',
                  color: isRed ? 'white' : '#0d2280',
                  boxShadow: isRed ? '0 4px 14px rgba(220,28,28,0.4)' : '0 4px 14px rgba(0,0,0,0.2)',
                }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="hidden xs:inline">{banner.cta}</span>
                <span className="xs:hidden">Book Now</span>
              </Link>
              <Link href={banner.secondaryHref}
                className="inline-flex items-center gap-1.5 px-3 md:px-6 py-2 md:py-3 text-[11px] md:text-sm font-bold rounded-lg transition-all duration-200 hover:bg-white/10"
                style={{ border: '1.5px solid rgba(255,255,255,0.35)', color: 'white' }}>
                {banner.secondaryCta}
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                  <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            </div>
          </div>

          {/* Image — mobile (LCP element on small screens) */}
          <div className="flex md:hidden flex-shrink-0 w-24 sm:w-36 self-stretch items-end justify-center pr-3 pb-0">
            <div className="relative w-24 sm:w-36 h-36 sm:h-48 rounded-xl overflow-hidden"
              style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
              <Image
                key={`mobile-${banner.id}`}
                src={banner.image}
                alt={banner.imageAlt}
                fill
                priority={banner.id === 1}
                sizes="(max-width: 640px) 96px, 144px"
                quality={80}
                placeholder="blur"
                blurDataURL={BLUR_PLACEHOLDER}
                className="object-cover"
                style={{ objectPosition: 'center top' }}
              />
            </div>
          </div>

          {/* Image — desktop */}
          <div className="hidden md:flex flex-shrink-0 w-64 lg:w-80 xl:w-96 h-full items-end justify-center pr-6 lg:pr-8 pb-0">
            <div className="relative">
              {/* Glow behind image */}
              <div className="absolute inset-0 rounded-2xl blur-2xl opacity-30"
                style={{ background: isRed ? '#dc1c1c' : '#3b5ef5', transform: 'scale(0.9) translateY(10px)' }} />
              <Image
                key={banner.id}
                src={banner.image}
                alt={banner.imageAlt}
                width={320}
                height={360}
                priority={banner.id === 1}
                sizes="(max-width: 1024px) 256px, 320px"
                quality={80}
                placeholder="blur"
                blurDataURL={BLUR_PLACEHOLDER}
                className="relative w-64 lg:w-80 h-72 lg:h-[360px] object-cover rounded-2xl animate-fade-in-up"
                style={{ boxShadow: '0 16px 48px rgba(0,0,0,0.4)', width: undefined, height: undefined, maxWidth: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-3 left-4 md:left-10 flex items-center gap-2">
          {banners.map((_, i) => (
            <button key={i} onClick={() => goTo(i)}
              className="h-1.5 rounded-full transition-all duration-400"
              style={{
                width: i === current ? '24px' : '6px',
                background: i === current ? 'white' : 'rgba(255,255,255,0.3)',
              }}
              aria-label={`Slide ${i + 1}`} />
          ))}
        </div>

        {/* Slide counter */}
        <div className="absolute bottom-2.5 right-4 md:right-10 text-white/40 text-xs font-bold">
          {String(current + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
        </div>
      </div>
    </section>
  );
}
