'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { getFacilityPhotos, getFacilityPhotosFromServer, FACILITY_EVENT, type FacilityPhoto } from '@/lib/bookingStore';

const DEFAULT_PHOTOS: FacilityPhoto[] = [
  { image: '/assets/images/IMG-20260801-WA0009-1787064929322.jpg', title: 'ENT & Examination Room', tag: 'FIRST IN KARWAR' },
  { image: '/assets/images/IMG-20260801-WA0010-1787064929358.jpg', title: 'Automated Laboratory', tag: 'FIRST IN KARWAR' },
];

const TAG_GRADIENTS = [
  'linear-gradient(135deg, #dc1c1c, #a81212)',
  'linear-gradient(135deg, #1a3fdb, #0d2280)',
];

const firstTimeFacilities = [
  { icon: '🤖', title: 'Automated Modern Laboratory', desc: 'Robotic analyzers with LIS bi-directional interface for precise, fast results.' },
  { icon: '🧬', title: 'Hormonal Analyzer (ECLIA)', desc: 'Advanced ECLIA technology for TSH, Free T3/T4 thyroid hormone testing.' },
  { icon: '💉', title: 'Diagnostic Prick Test', desc: 'Skin allergy test for Type I hypersensitivity — identify 40+ allergens.' },
  { icon: '👃', title: 'ENT Endoscopy with Printout', desc: 'Ear, nose and throat endoscopy with instant printed diagnostic report.' },
  { icon: '🔇', title: 'Soundproof Audiometry Booth', desc: 'Clinically accurate hearing assessment in a fully soundproofed environment.' },
  { icon: '📡', title: 'Fuji Computerised X-Ray', desc: 'Computed/Digital radiography (CR/DR) for high-resolution imaging.' },
  { icon: '🔭', title: 'Gastro Endoscopy (EGD)', desc: 'Upper GI tract endoscopy for stomach, esophagus, and duodenum diagnosis.' },
  { icon: '🔬', title: 'FNAC & Histopathology', desc: 'Microscopic cellular and tissue diagnosis for cancer screening and pathology.' },
];

const regularFacilities = [
  { icon: '❤️', title: 'ECG', desc: '12-lead electrocardiogram for heart rhythm analysis' },
  { icon: '🫁', title: 'PFT', desc: 'Spirometry / Lung function test for respiratory assessment' },
  { icon: '🧠', title: 'EEG', desc: 'Electroencephalogram for brain activity monitoring' },
  { icon: '⚡', title: 'NCS', desc: 'Nerve Conduction Study for peripheral nerve disorders' },
  { icon: '📊', title: 'ABPM', desc: '24-hour Ambulatory Blood Pressure Monitoring' },
  { icon: '💓', title: 'Holter ECG', desc: '24 to 96 hours continuous cardiac monitoring' },
  { icon: '🫀', title: 'ECHO', desc: 'Echocardiography / Heart scanning with Doppler' },
  { icon: '📷', title: 'Ultrasonography', desc: 'USG for soft tissue and obstetric imaging' },
  { icon: '🏃', title: 'TMT', desc: 'Treadmill stress test for cardiac fitness evaluation' },
];

export default function FacilitiesSection() {
  const [photos, setPhotos] = useState<FacilityPhoto[]>(DEFAULT_PHOTOS);

  useEffect(() => {
    let active = true;
    const loadLocal = () => {
      const local = getFacilityPhotos().filter(p => p.image);
      if (active && local.length > 0) setPhotos(local);
    };
    loadLocal();
    getFacilityPhotosFromServer().then(res => {
      if (!active || !res) return;
      // Once the admin has saved, only the images they added are shown
      if (res.configured) setPhotos(res.photos.filter(p => p.image));
    });
    window.addEventListener(FACILITY_EVENT, loadLocal);
    return () => {
      active = false;
      window.removeEventListener(FACILITY_EVENT, loadLocal);
    };
  }, []);

  return (
    <section className="py-8 sm:py-12 bg-white">
      <div className="container-inner">

        {/* Photo Showcase */}
        {photos.length > 0 && (
        <div className="mb-8 sm:mb-12">
          <div className="section-badge-blue mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
            Our Facilities
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#0a0a0f] mb-2">Inside ARTH Medical Centre</h2>
          <p className="text-sm text-[#8a8aaa] font-medium mb-5 sm:mb-6">State-of-the-art infrastructure built for precision diagnostics and patient comfort.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {photos.map((p, i) => (
              <div key={`${p.image}-${i}`} className="relative rounded-2xl overflow-hidden group"
                style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
                <div className="relative w-full" style={{ height: '200px' }}>
                  <Image
                    src={p.image}
                    alt={p.title ? `${p.title} at ARTH Medical Centre` : 'ARTH Medical Centre facility'}
                    fill
                    unoptimized={p.image.startsWith('/api/')}
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 600px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                {p.title && (
                  <>
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,10,15,0.8) 0%, transparent 60%)' }} />
                    <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                      <span className="text-white font-black text-sm">{p.title}</span>
                    </div>
                  </>
                )}
                {p.tag && (
                  <div className="absolute top-3 left-3">
                    <span className="text-white text-[10px] font-black px-2.5 py-1 rounded-full"
                      style={{ background: TAG_GRADIENTS[i % TAG_GRADIENTS.length] }}>
                      {p.tag}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        )}

        {/* First Time in Karwar */}
        <div className="mb-8 sm:mb-12">
          <div className="section-badge-red mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#dc1c1c]" />
            🏆 First Time in Karwar
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#0a0a0f] mb-2">Pioneering Facilities</h2>
          <p className="text-sm text-[#8a8aaa] font-medium mb-6 sm:mb-8">Technologies and services introduced for the first time in Karwar by ARTH Medical Centre.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {firstTimeFacilities.map((f, i) => (
              <div key={i}
                className="relative p-4 sm:p-5 rounded-2xl transition-all duration-200 hover:scale-[1.02] group"
                style={{ background: i % 2 === 0 ? '#f0f4ff' : '#fff0f0', border: `1.5px solid ${i % 2 === 0 ? '#dce6ff' : '#ffd0d0'}` }}>
                <div className="absolute top-3 right-3">
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full"
                    style={{ color: i % 2 === 0 ? '#1a3fdb' : '#dc1c1c', background: i % 2 === 0 ? '#dce6ff' : '#ffd0d0' }}>
                    NEW
                  </span>
                </div>
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="text-sm font-black text-[#0a0a0f] mb-1.5 pr-8">{f.title}</h3>
                <p className="text-xs text-[#8a8aaa] font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Regular Facilities */}
        <div>
          <div className="section-badge-blue mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
            Comprehensive Care
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#0a0a0f] mb-2">Other Diagnostic Facilities</h2>
          <p className="text-sm text-[#8a8aaa] font-medium mb-6 sm:mb-8">Full-spectrum diagnostic services under one roof.</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3">
            {regularFacilities.map((f, i) => (
              <div key={i}
                className="p-3 sm:p-4 rounded-2xl text-center transition-all duration-200 hover:scale-[1.03] cursor-default group"
                style={{ background: '#f8f9ff', border: '1.5px solid #e8ecf8' }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.background = i % 2 === 0 ? '#f0f4ff' : '#fff0f0';
                  el.style.borderColor = i % 2 === 0 ? '#dce6ff' : '#ffd0d0';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLElement;
                  el.style.background = '#f8f9ff';
                  el.style.borderColor = '#e8ecf8';
                }}>
                <div className="text-xl sm:text-2xl mb-1.5 sm:mb-2">{f.icon}</div>
                <h3 className="text-xs font-black text-[#0a0a0f] mb-1">{f.title}</h3>
                <p className="text-[10px] text-[#8a8aaa] font-medium leading-snug hidden sm:block">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
