'use client';

import React, { useState } from 'react';
import Image from 'next/image';

const experiences = [
  {
    id: 'precision',
    icon: '🎯',
    tag: 'Choose precision',
    title: 'On time, every time!',
    points: [
      'Home blood collection at your doorstep — call 9008928338',
      'Most reports delivered within 24 hours',
      'Urgent reports processed on priority',
    ],
    image: '/assets/images/IMG-20260801-WA0009-1787064929322.jpg',
    imageAlt: 'Medical professional arriving on time for home sample collection in Karwar',
    accent: 'blue',
  },
  {
    id: 'experts',
    icon: '👨‍⚕️',
    tag: 'Expert collectors',
    title: 'Meet our trained Phlebotomists!',
    points: [
      'Hygienic, well-groomed, and professional staff',
      'Qualified technicians with years of diagnostic experience',
      'Trained for safe, painless blood collection',
    ],
    image: '/assets/images/IMG-20260801-WA0010-1787064929358.jpg',
    imageAlt: 'Trained phlebotomist in uniform ready for home blood collection in Karwar',
    accent: 'red',
  },
  {
    id: 'painless',
    icon: '💉',
    tag: 'No more painful pricks',
    title: 'Experience painless testing!',
    points: [
      'Single, painless prick technique by our experts',
      'Sterile, single-use equipment every time',
      'Micro-sampling with high analytical sensitivity',
    ],
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80',
    imageAlt: 'Painless blood sample collection using single-use sterile equipment',
    accent: 'blue',
  },
  {
    id: 'labs',
    icon: '🔬',
    tag: 'Automated modern lab',
    title: 'First of its kind in Karwar!',
    points: [
      'Fully automated & interfaced most modern laboratory',
      'Bi-directional LIS for secure digital result transmission',
      'Barcode tracking from sample collection to final report',
    ],
    image: '/assets/images/IMG-20260801-WA0010-1787064929358.jpg',
    imageAlt: 'ARTH Medical Centre automated laboratory interior in Karwar',
    accent: 'red',
  },
];

export default function ExperienceSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = experiences?.[activeIndex];

  return (
    <section className="experience-section py-12 md:py-16">
      <div className="container-inner">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          {/* Image side */}
          <div className="flex-shrink-0 w-full md:w-80">
            <div className="relative">
              {/* Decorative frame */}
              <div className="absolute inset-0 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.08)', transform: 'rotate(-2deg)', border: '1px solid rgba(255,255,255,0.15)' }} />
              {/* Fixed-size container prevents CLS */}
              <div className="relative w-full md:w-80 h-72 rounded-2xl overflow-hidden animate-fade-in-up"
                style={{ boxShadow: '0 16px 48px rgba(0,0,0,0.4)' }}>
                <Image
                  key={active?.id}
                  src={active?.image}
                  alt={active?.imageAlt || ''}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              {/* Trust badge */}
              <div className="absolute bottom-4 left-4 bg-white rounded-xl px-3 py-2 flex items-center gap-2"
                style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #dce6ff, #c0d0ff)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="#1a3fdb"/>
                  </svg>
                </div>
                <div>
                  <div className="text-xs font-black text-[#0a0a0f]">Trusted by</div>
                  <div className="text-xs font-black" style={{ color: '#1a3fdb' }}>292+ patients</div>
                </div>
              </div>
            </div>
          </div>

          {/* Content side */}
          <div className="flex-1">
            <div className="section-badge-blue mb-4" style={{ background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              The ARTH Experience
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-6">
              The ARTH Medical Experience
            </h2>

            {/* Tab buttons */}
            <div className="flex flex-wrap gap-2 mb-6">
              {experiences?.map((exp, i) => (
                <button key={exp?.id} onClick={() => setActiveIndex(i)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                    i === activeIndex ? 'text-[#0d2280] shadow-lg' : 'text-white/70 hover:text-white'
                  }`}
                  style={i === activeIndex
                    ? { background: 'white', boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }
                    : { background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <span>{exp?.icon}</span>
                  <span className="hidden sm:inline">{exp?.tag}</span>
                </button>
              ))}
            </div>

            {/* Active content */}
            <div key={active?.id} className="animate-slide-in">
              <div className="text-xs font-black mb-1 tracking-wider uppercase"
                style={{ color: active?.accent === 'blue' ? '#93b4ff' : '#ff9999' }}>
                {active?.tag}
              </div>
              <h3 className="text-xl md:text-2xl font-black text-white mb-4">{active?.title}</h3>
              <ul className="space-y-2.5">
                {active?.points?.map((point, i) => (
                  <li key={i} className="flex items-start gap-3 text-white/80 text-sm font-medium">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: active?.accent === 'blue' ? 'rgba(26,63,219,0.4)' : 'rgba(220,28,28,0.4)', border: `1px solid ${active?.accent === 'blue' ? '#93b4ff' : '#ff9999'}` }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                        <path d="M5 13l4 4L19 7" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
