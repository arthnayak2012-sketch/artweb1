'use client';

import React from 'react';

const organs = [
  { id: 'heart', name: 'Heart', emoji: '❤️', bg: '#fff0f0', border: '#ffd0d0', accent: '#dc1c1c' },
  { id: 'kidney', name: 'Kidney', emoji: '🫘', bg: '#f0f4ff', border: '#dce6ff', accent: '#1a3fdb' },
  { id: 'liver', name: 'Liver', emoji: '🟤', bg: '#fff5f0', border: '#ffd8c0', accent: '#dc1c1c' },
  { id: 'thyroid', name: 'Thyroid', emoji: '🦋', bg: '#f0f4ff', border: '#dce6ff', accent: '#1a3fdb' },
  { id: 'vitamins', name: 'Vitamins', emoji: '💊', bg: '#fff0f0', border: '#ffd0d0', accent: '#dc1c1c' },
  { id: 'hormones', name: 'Hormones', emoji: '⚗️', bg: '#f0f4ff', border: '#dce6ff', accent: '#1a3fdb' },
  { id: 'blood', name: 'Blood', emoji: '🩸', bg: '#fff0f0', border: '#ffd0d0', accent: '#dc1c1c' },
  { id: 'lungs', name: 'Lungs', emoji: '🫁', bg: '#f0f4ff', border: '#dce6ff', accent: '#1a3fdb' },
  { id: 'reproductive', name: 'Reproductive', emoji: '🧬', bg: '#fff0f0', border: '#ffd0d0', accent: '#dc1c1c' },
];

export default function BodyOrgansSection() {
  return (
    <section className="py-8 md:py-10 bg-white">
      <div className="container-inner">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-6 md:mb-8">
          <div>
            <div className="section-badge-blue mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
              Organ-Specific Tests
            </div>
            <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-[#0a0a0f] leading-tight">
              For Vital Body Organs
            </h2>
            <p className="text-xs md:text-sm text-[#8a8aaa] mt-1.5 max-w-md font-medium">
              Comprehensive diagnostic tests tailored for vital body organs — specialized care you deserve.
            </p>
          </div>
          <a href="#checkups"
            className="inline-flex items-center gap-1.5 text-sm font-bold transition-all hover:scale-105 self-start md:self-auto px-4 py-2 rounded-lg"
            style={{ background: '#f0f4ff', color: '#1a3fdb', border: '1.5px solid #dce6ff' }}>
            View All Checkups
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-9 gap-2 md:gap-3">
          {organs.map((organ) => (
            <div key={organ.id}
              className="organ-card p-2.5 md:p-3 flex flex-col items-center gap-2 text-center cursor-pointer"
              style={{ borderColor: organ.border, background: organ.bg }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = organ.accent; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = organ.border; }}>
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-xl md:text-2xl bg-white"
                style={{ boxShadow: `0 2px 8px ${organ.accent}25` }}>
                {organ.emoji}
              </div>
              <h3 className="text-[10px] md:text-xs font-bold text-[#0a0a0f] leading-tight">{organ.name}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
