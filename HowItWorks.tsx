'use client';

import React from 'react';

const steps = [
  {
    num: '01',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Book Online or via WhatsApp',
    description: 'Visit our website or WhatsApp us. Select your test or health package and add your details. Easy 2-minute booking.',
    accent: 'blue',
  },
  {
    num: '02',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="18" rx="2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <line x1="16" y1="2" x2="16" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <line x1="8" y1="2" x2="8" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <line x1="3" y1="10" x2="21" y2="10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    title: 'Choose a Time Slot',
    description: 'Pick a convenient time slot. Our trained phlebotomist will reach you within 60 minutes or at your preferred time.',
    accent: 'red',
  },
  {
    num: '03',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Painless Sample Collection',
    description: 'Our trained phlebotomist arrives at your doorstep for a painless, single-prick sample collection using sterile equipment.',
    accent: 'blue',
  },
  {
    num: '04',
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: 'Get Your Reports',
    description: 'Receive doctor-verified reports via WhatsApp and email within 6 hours. Access them anytime from your account.',
    accent: 'red',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-12 overflow-hidden" style={{ background: '#f8f9ff' }}>
      <div className="container-inner">
        <div className="text-center mb-10" style={{ animation: 'fadeSlideUp 0.6s ease both' }}>
          <div className="section-badge-blue mb-3 mx-auto w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
            Simple Process
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-[#0a0a0f] mb-3">
            How to Book a Test
          </h2>
          <p className="text-sm text-[#8a8aaa] max-w-lg mx-auto font-medium">
            Getting your lab tests done at home is simple, fast, and completely hassle-free with ARTH Medical Centre.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps?.map((step, index) => (
            <div key={step?.num} className="relative"
              style={{ animation: `fadeSlideUp 0.55s ease ${0.1 + index * 0.1}s both` }}>
              {/* Connector */}
              {index < steps?.length - 1 && (
                <div className="hidden lg:block absolute top-8 z-0"
                  style={{ left: '64px', width: 'calc(100% - 32px)', height: '2px', background: 'linear-gradient(90deg, #dce6ff, #ffd0d0)' }} />
              )}

              <div
                className="relative z-10 flex flex-col items-center text-center p-5 rounded-2xl bg-white"
                style={{
                  border: `1.5px solid ${step?.accent === 'blue' ? '#dce6ff' : '#ffd0d0'}`,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                  transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-6px) scale(1.03)';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 16px 40px rgba(0,0,0,0.10)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = '';
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.04)';
                }}
              >
                {/* Icon circle */}
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 relative"
                  style={{
                    background: step?.accent === 'blue' ? 'linear-gradient(135deg, #1a3fdb, #0d2280)' : 'linear-gradient(135deg, #dc1c1c, #a81212)',
                    boxShadow: `0 4px 14px ${step?.accent === 'blue' ? 'rgba(26,63,219,0.3)' : 'rgba(220,28,28,0.3)'}`,
                    transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)',
                  }}>
                  {step?.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center"
                    style={{ background: step?.accent === 'blue' ? '#dc1c1c' : '#1a3fdb', border: '2px solid white' }}>
                    {index + 1}
                  </span>
                </div>
                <h3 className="text-sm font-black text-[#0a0a0f] mb-2">{step?.title}</h3>
                <p className="text-xs text-[#8a8aaa] leading-relaxed font-medium">{step?.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10" style={{ animation: 'fadeSlideUp 0.6s ease 0.5s both' }}>
          <a href="https://wa.me/917777873333?text=Hi, I want to book a lab test"
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 text-white text-sm font-black px-8 py-3.5 rounded-xl"
            style={{
              background: 'linear-gradient(135deg, #1a3fdb, #0d2280)',
              boxShadow: '0 6px 20px rgba(26,63,219,0.35)',
              transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1.06)';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 12px 32px rgba(26,63,219,0.45)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLAnchorElement).style.transform = '';
              (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 6px 20px rgba(26,63,219,0.35)';
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Book Now on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
