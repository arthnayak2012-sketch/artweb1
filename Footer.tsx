'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { DEFAULT_SOCIAL_LINKS, SOCIAL_LINKS_EVENT, getSocialLinks, getSocialLinksFromServer, DEFAULT_LOCATION, LOCATION_EVENT, getLocationInfo, getLocationInfoFromServer, type SocialLinks, type LocationInfo } from '@/lib/bookingStore';

const footerLinks = {
  company: [
    { label: 'About Us', href: '/contact-us' },
    { label: 'Our Services', href: '/services' },
    { label: 'Departments', href: '/#departments' },
    { label: 'Facilities', href: '/#facilities' },
    { label: 'Contact Us', href: '/contact-us' },
  ],
  services: [
    { label: 'Lab Tests', href: '/tests' },
    { label: 'Health Checkups', href: '/tests' },
    { label: 'Home Collection', href: '/tests' },
    { label: "Women\'s Health", href: '/tests' },
    { label: 'My Bookings', href: '/my-bookings' },
    { label: 'Download Reports', href: '/reports' },
  ],
  policy: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Service', href: '/terms-of-service' },
  ],
};

const popularTests = [
  'HbA1c Test', 'CBC Test', 'Thyroid Test (TSH)', 'Vitamin D Test', 'Vitamin B12 Test',
  'Lipid Profile', 'Liver Function Test', 'Kidney Function Test', 'Dengue Test',
  'Urine Routine Test', 'Blood Sugar Test', 'HIV 1 and 2',
];

const INSTAGRAM_ICON = 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z';
const FACEBOOK_ICON = 'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z';
const YOUTUBE_ICON = 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z';

export default function Footer() {
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(DEFAULT_SOCIAL_LINKS);
  const [location, setLocation] = useState<LocationInfo>(DEFAULT_LOCATION);

  useEffect(() => {
    let stopped = false;

    // Show the last known links instantly, then follow the server (source of truth)
    setSocialLinks(getSocialLinks());
    setLocation(getLocationInfo());

    const refresh = async () => {
      const [links, loc] = await Promise.all([getSocialLinksFromServer(), getLocationInfoFromServer()]);
      if (!stopped) {
        setSocialLinks(links);
        setLocation(loc);
      }
    };
    const onLocalUpdate = () => {
      if (!stopped) {
        setSocialLinks(getSocialLinks());
        setLocation(getLocationInfo());
      }
    };

    refresh();
    const interval = setInterval(refresh, 20000);
    window.addEventListener(SOCIAL_LINKS_EVENT, onLocalUpdate);
    window.addEventListener(LOCATION_EVENT, onLocalUpdate);
    window.addEventListener('focus', refresh);
    return () => {
      stopped = true;
      clearInterval(interval);
      window.removeEventListener(SOCIAL_LINKS_EVENT, onLocalUpdate);
      window.removeEventListener(LOCATION_EVENT, onLocalUpdate);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const socials = [
    { label: 'Instagram', icon: INSTAGRAM_ICON, href: (socialLinks.instagram || '').trim() },
    { label: 'Facebook', icon: FACEBOOK_ICON, href: (socialLinks.facebook || '').trim() },
    { label: 'YouTube', icon: YOUTUBE_ICON, href: (socialLinks.youtube || '').trim() },
  ].filter(s => s.href);

  return (
    <footer>
      {/* Popular tests */}
      <div className="py-8 border-t" style={{ background: '#f8f9ff', borderColor: '#e8ecf8' }}>
        <div className="container-inner">
          <h3 className="text-sm font-black text-[#0a0a0f] mb-4">Popular Lab Tests</h3>
          <div className="flex flex-wrap gap-2">
            {popularTests.map((test) => (
              <a key={test} href="/tests"
                className="text-xs font-semibold px-3 py-1.5 rounded-full transition-all hover:scale-105"
                style={{ background: 'white', color: '#5a6080', border: '1.5px solid #e8ecf8' }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.color = '#1a3fdb';
                  el.style.borderColor = '#1a3fdb';
                  el.style.background = '#f0f4ff';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.color = '#5a6080';
                  el.style.borderColor = '#e8ecf8';
                  el.style.background = 'white';
                }}>
                {test}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="footer-dark py-10">
        <div className="container-inner">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
            {/* Brand */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative">
                  <Image
                    src="/assets/images/dr.anvith_F-1788702074178.JPG"
                    alt="ARTH Medical Centre hospital logo"
                    width={48}
                    height={48}
                    className="w-12 h-12 rounded-full object-cover"
                    style={{ border: '2.5px solid #dc1c1c', boxShadow: '0 0 0 2px rgba(220,28,28,0.2)' }}
                  />
                </div>
                <div>
                  <div className="font-black text-lg text-white leading-tight tracking-wide">ARTH</div>
                  <div className="font-bold text-xs leading-tight tracking-widest uppercase" style={{ color: '#dc1c1c' }}>Medical Centre</div>
                </div>
              </div>
              <p className="text-xs text-white/50 leading-relaxed mb-5 max-w-xs font-medium">
                Karwar&apos;s trusted diagnostic centre since 2012. Rated 4.4★ by 292+ patients on JustDial. State-of-the-art automated lab with home blood collection facility.
              </p>

              {/* Contact info */}
              <div className="space-y-2.5 mb-5">
                {[
                  {
                    icon: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
                    content: location.address,
                    isText: true,
                  },
                ].map((item, i) => (
                  <a key={i} href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2.5 hover:opacity-80 transition-opacity">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="mt-0.5 flex-shrink-0">
                      <path d={item.icon} fill="rgba(255,255,255,0.4)"/>
                    </svg>
                    <span className="text-xs text-white/50 leading-relaxed font-medium">{item.content}</span>
                  </a>
                ))}
                <div className="flex items-center gap-2.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="rgba(255,255,255,0.4)"/>
                  </svg>
                  <div className="flex flex-col gap-0.5">
                    {location.phone1 && (
                      <a href={`tel:${location.phone1.replace(/[^+\d]/g, '')}`} className="text-xs text-white/50 hover:text-white transition-colors font-medium">
                        {location.phone1}{location.phone1Label ? ` (${location.phone1Label})` : ''}
                      </a>
                    )}
                    {location.phone2 && (
                      <a href={`tel:${location.phone2.replace(/[^+\d]/g, '')}`} className="text-xs text-white/50 hover:text-white transition-colors font-medium">
                        {location.phone2}{location.phone2Label ? ` (${location.phone2Label})` : ''}
                      </a>
                    )}
                  </div>
                </div>
                {location.email && (
                  <div className="flex items-center gap-2.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="rgba(255,255,255,0.4)"/>
                    </svg>
                    <a href={`mailto:${location.email}`} className="text-xs text-white/50 hover:text-white transition-colors font-medium break-all">{location.email}</a>
                  </div>
                )}
                {(location.hoursLine1 || location.hoursLine2) && (
                  <div className="flex items-center gap-2.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" fill="rgba(255,255,255,0.4)"/>
                    </svg>
                    <div className="flex flex-col gap-0.5">
                      {location.hoursLine1 && <span className="text-xs text-white/50 font-medium">{location.hoursLine1}</span>}
                      {location.hoursLine2 && <span className="text-xs text-white/50 font-medium">{location.hoursLine2}</span>}
                    </div>
                  </div>
                )}
              </div>

              {/* Social links — loaded from server, updates all devices */}
              {socials.length > 0 && (
              <div className="flex gap-2.5">
                {socials.map((social) => (
                  <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={`Follow us on ${social.label}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#dc1c1c'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                      <path d={social.icon}/>
                    </svg>
                  </a>
                ))}
              </div>
              )}
            </div>

            {/* Links */}
            {[
              { title: 'Company', links: footerLinks.company },
              { title: 'Services', links: footerLinks.services },
              { title: 'Policy', links: footerLinks.policy },
            ].map(section => (
              <div key={section.title}>
                <h4 className="text-sm font-black text-white mb-4 tracking-wide">{section.title}</h4>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href}
                        className="text-xs text-white/40 hover:text-white transition-colors font-medium">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="border-t pt-6 flex flex-col md:flex-row items-center justify-between gap-3"
            style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            <p className="text-xs text-white/30 font-medium">
              &copy; 2025 ARTH Medical Centre, Karwar. All rights reserved. Established 2012.
            </p>
            <div className="flex items-center gap-4">
              <Link href="/terms-of-service" className="text-xs text-white/30 hover:text-white/60 transition-colors font-medium">Terms</Link>
              <span className="text-white/15">|</span>
              <Link href="/privacy-policy" className="text-xs text-white/30 hover:text-white/60 transition-colors font-medium">Privacy Policy</Link>
            </div>
          </div>

          {/* Staff & Admin */}
          <div className="border-t mt-4 pt-4 flex items-center justify-center gap-6"
            style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <Link href="/staff"
              className="text-xs text-white/20 hover:text-white/50 transition-colors flex items-center gap-1.5 font-medium">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Staff Login
            </Link>
            <span className="text-white/10">|</span>
            <Link href="/admin"
              className="text-xs text-white/20 hover:text-white/50 transition-colors flex items-center gap-1.5 font-medium">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
