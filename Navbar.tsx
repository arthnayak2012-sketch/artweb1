'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { getSession, clearSession, type AuthSession } from '@/lib/authStore';
import useWhatsAppNumber from '@/lib/useWhatsAppNumber';

interface NavbarProps {
  cartCount: number;
}

export default function Navbar({ cartCount }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const router = useRouter();
  const whatsappNumber = useWhatsAppNumber();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setSession(getSession());
    const handleStorage = () => setSession(getSession());
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function handleLogout() {
    clearSession();
    setSession(null);
    setMobileMenuOpen(false);
    router.push('/');
  }

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-all duration-300 ${
        scrolled ? 'shadow-[0_4px_24px_rgba(26,63,219,0.12)]' : 'border-b border-[#e8ecf8]'
      }`}
    >
      {/* Top accent line */}
      <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #dc1c1c 0%, #1a3fdb 50%, #dc1c1c 100%)' }} />

      <div className="container-inner h-14 md:h-[72px] flex items-center justify-between gap-2 md:gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 md:gap-3 flex-shrink-0 group">
          <div className="relative">
            <Image
              src="/assets/images/dr.anvith_F-1791558957448.JPG"
              alt="ARTH Medical Centre logo"
              width={44}
              height={44}
              className="w-9 h-9 md:w-11 md:h-11 rounded-full object-cover flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
              style={{ border: '2.5px solid #1a3fdb', boxShadow: '0 0 0 2px rgba(26,63,219,0.15)' }}
              sizes="44px"
              priority
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-white flex items-center justify-center"
              style={{ border: '1.5px solid #dc1c1c' }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#dc1c1c' }} />
            </div>
          </div>
          <div className="min-w-0">
            <div className="font-black text-sm md:text-base leading-tight tracking-wide" style={{ color: '#0d2280' }}>ARTH</div>
            <div className="font-bold text-[9px] md:text-[11px] leading-tight tracking-widest uppercase" style={{ color: '#dc1c1c' }}>Medical Centre</div>
          </div>
        </Link>

        {/* Location — desktop */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg flex-shrink-0"
          style={{ background: '#f5f7ff', border: '1px solid #dce6ff' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#dc1c1c"/>
          </svg>
          <div>
            <div className="text-[9px] text-[#8a8aaa] font-semibold tracking-wider uppercase">Location</div>
            <div className="text-[11px] font-bold" style={{ color: '#0d2280' }}>Karwar, Karnataka</div>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-end">
          {[
            { href: '/tests', label: 'Tests & Packages', icon: 'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18' },
            { href: '/book-collection', label: 'Home Collection', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            { href: '/my-bookings', label: 'My Bookings', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
            { href: '/reports', label: 'Reports', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
          ].map(item => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#2d2d3d] hover:text-[#1a3fdb] transition-all duration-200 rounded-lg hover:bg-[#f5f7ff] group">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="group-hover:scale-110 transition-transform">
                <path d={item.icon} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {item.label}
            </Link>
          ))}

          <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi ARTH Medical Centre, I need help')}`}
            target="_blank" rel="noopener noreferrer"
            className="nav-support-btn flex items-center gap-1.5 px-4 py-2 text-sm ml-1">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Support
          </a>

          {/* Auth button — desktop */}
          {session ? (
            <div className="flex items-center gap-2 ml-1">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: '#f5f7ff', border: '1px solid #dce6ff' }}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-black"
                  style={{ background: 'linear-gradient(135deg, #1a3fdb 0%, #0d2280 100%)' }}>
                  {session.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-bold max-w-[80px] truncate" style={{ color: '#0d2280' }}>{session.name}</span>
              </div>
              <button onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-all"
                style={{ background: '#fff5f5', color: '#dc1c1c', border: '1px solid #ffd0d0' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Logout
              </button>
            </div>
          ) : (
            <Link href="/login"
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg ml-1 transition-all"
              style={{ background: 'linear-gradient(135deg, #1a3fdb 0%, #0d2280 100%)', color: 'white', boxShadow: '0 2px 8px rgba(26,63,219,0.25)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Login
            </Link>
          )}

          <Link href="/checkout" className="nav-cart-btn flex items-center gap-1.5 px-4 py-2 text-sm relative ml-1">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-10 2a2 2 0 100 4 2 2 0 000-4z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: '#0d2280', border: '2px solid white' }}>
                {cartCount}
              </span>
            )}
            Cart
          </Link>
        </nav>

        {/* Mobile: Cart + Hamburger */}
        <div className="md:hidden flex items-center gap-1.5">
          <Link href="/checkout" className="nav-cart-btn relative flex items-center gap-1 px-3 py-2 text-xs">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-10 2a2 2 0 100 4 2 2 0 000-4z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center"
                style={{ background: '#0d2280' }}>
                {cartCount}
              </span>
            )}
          </Link>
          <button
            className="p-2 rounded-lg transition-colors"
            style={{ background: mobileMenuOpen ? '#f5f7ff' : 'transparent' }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              {mobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" stroke="#1a3fdb" strokeWidth="2.5" strokeLinecap="round"/>
              ) : (
                <>
                  <path d="M4 6h16" stroke="#0d2280" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M4 12h10" stroke="#0d2280" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M4 18h16" stroke="#0d2280" strokeWidth="2.5" strokeLinecap="round"/>
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#e8ecf8] px-4 py-3 flex flex-col gap-1"
          style={{ boxShadow: '0 8px 24px rgba(26,63,219,0.10)' }}>
          {[
            { href: '/tests', label: 'Tests & Packages', icon: 'M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18' },
            { href: '/book-collection', label: 'Home Collection', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            { href: '/my-bookings', label: 'My Bookings', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
            { href: '/reports', label: 'Download Reports', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
          ].map(item => (
            <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 text-sm font-semibold text-[#2d2d3d] py-3 px-3 rounded-lg hover:bg-[#f5f7ff] active:bg-[#f5f7ff] transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d={item.icon} stroke="#1a3fdb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {item.label}
            </Link>
          ))}
          <a href={`https://wa.me/${whatsappNumber}`} onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 text-sm font-semibold py-3 px-3 rounded-lg hover:bg-[#f5f7ff] active:bg-[#f5f7ff] transition-colors"
            style={{ color: '#1a3fdb' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp Support
          </a>
          <div className="border-t border-[#e8ecf8] my-1" />

          {/* Auth section — mobile */}
          {session ? (
            <div className="flex flex-col gap-2 px-1">
              <div className="flex items-center gap-3 py-2 px-3 rounded-lg" style={{ background: '#f5f7ff' }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-black flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #1a3fdb 0%, #0d2280 100%)' }}>
                  {session.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate" style={{ color: '#0d2280' }}>{session.name}</div>
                  <div className="text-xs truncate" style={{ color: '#8a8aaa' }}>+91 {session.phone}</div>
                </div>
              </div>
              <button onClick={handleLogout}
                className="flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold transition-colors"
                style={{ background: '#fff5f5', color: '#dc1c1c', border: '1px solid #ffd0d0' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center text-xs font-bold py-2.5 rounded-lg transition-colors text-white"
                style={{ background: 'linear-gradient(135deg, #1a3fdb 0%, #0d2280 100%)' }}>
                Patient Login
              </Link>
              <Link href="/staff" onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center text-xs font-bold py-2.5 rounded-lg transition-colors"
                style={{ background: '#f5f7ff', color: '#1a3fdb', border: '1px solid #dce6ff' }}>
                Staff Login
              </Link>
              <Link href="/admin" onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center text-xs font-bold py-2.5 rounded-lg transition-colors"
                style={{ background: '#fff5f5', color: '#dc1c1c', border: '1px solid #ffd0d0' }}>
                Admin
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
