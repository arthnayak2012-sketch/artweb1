'use client';

import React, { useState, useRef } from 'react';

const testimonials = [
  { id: 1, name: 'Suresh Naik', date: '14 Mar 2025', location: 'Karwar', rating: 5.0, text: 'The hospital is clean and well-maintained. Doctors are very knowledgeable and experienced. They gave proper medication and explained everything clearly. Highly recommend ARTH Medical Centre.' },
  { id: 2, name: 'Rekha Hegde', date: '22 Jan 2025', location: 'Karwar', rating: 5.0, text: 'Staff is friendly, cooperative, and very helpful. The lab tests were done quickly and reports were accurate. Home collection service is very convenient — they came right on time.' },
  { id: 3, name: 'Mahesh Shetty', date: '8 Feb 2025', location: 'Karwar', rating: 5.0, text: 'Best diagnostic centre in Karwar. The automated laboratory equipment gives very accurate results. Thyroid and blood sugar tests done here are reliable. Trusted this centre for years.' },
  { id: 4, name: 'Anitha Kamath', date: '5 Apr 2025', location: 'Brahmangalli, Karwar', rating: 5.0, text: 'Excellent service! The phlebotomist came home for blood collection and was very professional. Reports were ready the same day. The staff at the centre is always polite and helpful.' },
  { id: 5, name: 'Ravi Nayak', date: '18 Dec 2024', location: 'Karwar', rating: 4.0, text: 'Good diagnostic centre with modern equipment. The ENT endoscopy facility with printout is very useful — first time in Karwar. Doctors are experienced and give proper guidance.' },
  { id: 6, name: 'Savita Gawas', date: '30 Nov 2024', location: 'Karwar', rating: 5.0, text: 'Very satisfied with the services at ARTH Medical Centre. The X-ray and ultrasound facilities are top-notch. Reports are accurate and delivered promptly. Affordable prices too.' },
  { id: 7, name: 'Dinesh Pai', date: '10 Oct 2024', location: 'Karwar', rating: 5.0, text: 'ARTH Medical Centre has the best lab in Karwar. The automated and interfaced laboratory gives precise results. The hormonal analyzer for thyroid tests is very advanced. Highly recommended.' },
  { id: 8, name: 'Laxmi Naik', date: '25 Sep 2024', location: 'Karwar', rating: 4.0, text: 'Good experience overall. The centre is near the bus stand which is very convenient. Home collection service is available and the staff is trained and professional. Will visit again.' },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} width="12" height="12" viewBox="0 0 24 24" fill={star <= rating ? '#dc1c1c' : '#e8ecf8'}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  );
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

const avatarColors = [
  { bg: '#f0f4ff', color: '#1a3fdb' },
  { bg: '#fff0f0', color: '#dc1c1c' },
  { bg: '#f0f4ff', color: '#0d2280' },
  { bg: '#fff0f0', color: '#a81212' },
];

export default function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const visibleCount = 3;
  const maxIndex = testimonials.length - visibleCount;

  const scrollTo = (index: number) => {
    const clamped = Math.max(0, Math.min(index, maxIndex));
    setCurrentIndex(clamped);
    if (containerRef.current) {
      const cardWidth = containerRef.current.scrollWidth / testimonials.length;
      containerRef.current.scrollTo({ left: clamped * cardWidth, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-10" style={{ background: '#f8f9ff' }}>
      <div className="container-inner">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="section-badge-red mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dc1c1c]" />
              Patient Reviews
            </div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-4xl font-black text-[#0a0a0f]">4.4</span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4].map(s => (
                  <svg key={s} width="18" height="18" viewBox="0 0 24 24" fill="#dc1c1c">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                ))}
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <defs>
                    <linearGradient id="halfStar">
                      <stop offset="40%" stopColor="#dc1c1c"/>
                      <stop offset="40%" stopColor="#e8ecf8"/>
                    </linearGradient>
                  </defs>
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="url(#halfStar)"/>
                </svg>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                style={{ background: '#fff0f0', color: '#dc1c1c', border: '1px solid #ffd0d0' }}>
                JustDial
              </span>
            </div>
            <p className="text-sm font-bold text-[#0a0a0f]">292+ Reviews — Karwar&apos;s Trusted Diagnostic Centre</p>
          </div>

          <div className="flex gap-2">
            {[
              { dir: 'prev', path: 'M15 18l-6-6 6-6', disabled: currentIndex === 0, action: () => scrollTo(currentIndex - 1) },
              { dir: 'next', path: 'M9 18l6-6-6-6', disabled: currentIndex >= maxIndex, action: () => scrollTo(currentIndex + 1) },
            ].map(btn => (
              <button key={btn.dir} onClick={btn.action} disabled={btn.disabled}
                className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: 'white', border: '1.5px solid #e8ecf8', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                aria-label={btn.dir}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d={btn.path} stroke="#1a3fdb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div ref={containerRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
          style={{ scrollSnapType: 'x mandatory' }}>
          {testimonials.map((t, idx) => {
            const av = avatarColors[idx % avatarColors.length];
            return (
              <div key={t.id}
                className="testimonial-card flex-shrink-0 w-72 md:w-80 p-5"
                style={{ scrollSnapAlign: 'start' }}>
                {/* Quote mark */}
                <div className="text-4xl font-black leading-none mb-2" style={{ color: '#e8ecf8' }}>&ldquo;</div>
                <p className="text-sm text-[#2d2d3d] leading-relaxed line-clamp-4 mb-4 font-medium">
                  {t.text}
                </p>
                <div className="flex items-center justify-between pt-3 border-t border-[#e8ecf8]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0"
                      style={{ background: av.bg, color: av.color, border: `1.5px solid ${av.color}25` }}>
                      {getInitials(t.name)}
                    </div>
                    <div>
                      <div className="text-sm font-black text-[#0a0a0f]">{t.name}</div>
                      <div className="text-[10px] text-[#8a8aaa] font-medium">{t.date} · {t.location}</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StarRating rating={t.rating} />
                    <span className="text-[10px] font-black text-[#dc1c1c]">{t.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          <span className="text-xs text-[#8a8aaa] font-medium">Reviews sourced from</span>
          <span className="text-xs font-black" style={{ color: '#dc1c1c' }}>JustDial</span>
          <span className="text-xs text-[#8a8aaa] font-medium">· 4.4★ from 292 ratings</span>
        </div>
      </div>
    </section>
  );
}
