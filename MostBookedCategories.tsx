'use client';

import React from 'react';
import Link from 'next/link';

const categories = [
  {
    id: 'full-body',
    name: 'Full Body Checkup',
    desc: 'Complete health assessment with all key parameters',
    query: 'full body',
    tab: 'packages',
    color: 'red',
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="9" cy="7" r="4" stroke="white" strokeWidth="1.5"/>
        <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'womens-health',
    name: "Women\'s Health",
    desc: 'Hormonal & reproductive health panel',
    query: 'women',
    tab: 'packages',
    color: 'blue',
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="8" r="5" stroke="white" strokeWidth="1.5"/>
        <path d="M12 13v8M9 18h6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'diabetes',
    name: 'Diabetes Care',
    desc: 'HbA1c, blood sugar & insulin panel',
    query: 'diabetes',
    tab: 'packages',
    color: 'red',
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" fill="white"/>
      </svg>
    ),
  },
  {
    id: 'allergy',
    name: 'Allergy Checkup',
    desc: 'Identify 40+ allergens with prick test',
    query: 'allergy',
    tab: 'tests',
    color: 'blue',
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

export default function MostBookedCategories() {
  return (
    <section className="py-10 bg-white">
      <div className="container-inner">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <div className="section-badge-red mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dc1c1c]" />
              Top Categories
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0a0a0f] leading-tight">
              Most Booked<br />Checkups
            </h2>
            <p className="text-sm text-[#8a8aaa] mt-2 max-w-sm font-medium">
              Expert-designed health packages with home sample collection and fast digital reports.
            </p>
          </div>
          <Link href="/tests"
            className="inline-flex items-center gap-1.5 text-sm font-bold transition-all hover:scale-105 self-start md:self-auto px-4 py-2.5 rounded-lg"
            style={{ background: '#f0f4ff', color: '#1a3fdb', border: '1.5px solid #dce6ff' }}>
            View All Checkups
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {categories?.map((cat) => (
            <Link href={`/tests?tab=${cat?.tab}&q=${encodeURIComponent(cat?.query ?? '')}`} key={cat?.id}
              className={`${cat?.color === 'red' ? 'category-card-orange' : 'category-card-green'} p-3.5 sm:p-5 cursor-pointer min-h-[140px] sm:min-h-[160px] flex flex-col justify-between group`}>
              <div>
                <h3 className="text-sm md:text-base font-black text-white leading-snug mb-1">{cat?.name}</h3>
                <p className="text-white/60 text-xs font-medium leading-relaxed">{cat?.desc}</p>
              </div>
              <div className="flex items-end justify-between mt-4">
                <div className="opacity-80 group-hover:opacity-100 transition-opacity">
                  {cat?.icon}
                </div>
                <div className="w-8 h-8 rounded-full flex items-center justify-center transition-all group-hover:scale-110"
                  style={{ background: 'rgba(255,255,255,0.2)' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M9 18l6-6-6-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
