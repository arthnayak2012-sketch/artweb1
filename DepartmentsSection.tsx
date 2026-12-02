'use client';

import React, { useState, useEffect } from 'react';
import { getDoctors, getDoctorsFromServer, DOCTORS_EVENT, type Doctor } from '@/lib/bookingStore';

export default function DepartmentsSection() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selected, setSelected] = useState<Doctor | null>(null);

  useEffect(() => {
    const load = () => setDoctors(getDoctors().filter(d => d.visible));
    load();
    getDoctorsFromServer().then(load);
    window.addEventListener(DOCTORS_EVENT, load);
    return () => window.removeEventListener(DOCTORS_EVENT, load);
  }, []);

  if (doctors.length === 0) return null;

  const phoneHref = (n: string) => `tel:${n.replace(/[^+\d]/g, '')}`;

  return (
    <section id="doctors" className="py-12 bg-white">
      <div className="container-inner">
        <div className="mb-8">
          <div className="inline-block text-white text-xs font-extrabold px-3 py-1 rounded-full mb-3" style={{ background: '#1a56db' }}>OUR DOCTORS</div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-grey-160 mb-2">Meet Our Doctors</h2>
          <p className="text-sm text-grey-60 font-medium">Tap a doctor to see timings, fees and book an appointment.</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {doctors.map(doc => (
            <button
              key={doc.id}
              onClick={() => setSelected(doc)}
              className="text-left p-4 rounded-r3 border-2 border-transparent hover:border-blue-600 hover:shadow-level4 transition-all"
              style={{ background: '#f0f4ff' }}
            >
              <div className="w-16 h-16 rounded-full overflow-hidden bg-white mb-3 flex items-center justify-center text-3xl">
                {doc.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={doc.image} alt={`Photo of ${doc.name}`} loading="lazy" className="w-full h-full object-cover" />
                ) : '👨‍⚕️'}
              </div>
              <h3 className="text-sm font-extrabold text-grey-160 mb-0.5">{doc.name}</h3>
              <p className="text-xs font-bold mb-1" style={{ color: '#1a56db' }}>{doc.specialty}</p>
              {doc.work && <p className="text-xs text-grey-60 font-medium leading-snug line-clamp-2">{doc.work}</p>}
              <div className="mt-2 text-xs font-bold" style={{ color: '#1a56db' }}>View Details →</div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-5 flex items-start gap-4 border-b border-grey-10">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-blue-50 flex-shrink-0 flex items-center justify-center text-4xl">
                {selected.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selected.image} alt={`Photo of ${selected.name}`} className="w-full h-full object-cover" />
                ) : '👨‍⚕️'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-extrabold text-grey-160">{selected.name}</h3>
                <p className="text-sm font-bold" style={{ color: '#1a56db' }}>{selected.specialty}</p>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close" className="w-8 h-8 rounded-lg bg-grey-5 flex items-center justify-center hover:bg-grey-10 transition-colors">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="p-5 space-y-4">
              {selected.work && (
                <div>
                  <div className="text-xs font-extrabold text-grey-60 uppercase tracking-wide mb-1">Work</div>
                  <p className="text-sm text-grey-100 leading-relaxed">{selected.work}</p>
                </div>
              )}
              {selected.timing && (
                <div>
                  <div className="text-xs font-extrabold text-grey-60 uppercase tracking-wide mb-1">Timing</div>
                  <p className="text-sm font-semibold text-grey-160">{selected.timing}</p>
                </div>
              )}
              {selected.fees && (
                <div>
                  <div className="text-xs font-extrabold text-grey-60 uppercase tracking-wide mb-1">Fees</div>
                  <p className="text-sm font-semibold text-grey-160">{selected.fees}</p>
                </div>
              )}
              {selected.bookingNumber && (
                <a
                  href={phoneHref(selected.bookingNumber)}
                  className="block w-full text-center py-3 text-sm font-bold text-white rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #dc1c1c 0%, #a81212 100%)' }}
                >
                  Book Appointment · {selected.bookingNumber}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
