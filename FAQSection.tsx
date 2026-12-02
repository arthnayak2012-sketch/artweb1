'use client';

import React, { useState } from 'react';

const faqs = [
  { id: 'q1', question: 'What areas does ARTH Medical Centre provide home collection services?', answer: 'ARTH Medical Centre provides home lab collection services across major residential and commercial areas in the city. We cover a wide radius to ensure convenient access for all our patients. Contact us to confirm service availability in your specific area.' },
  { id: 'q2', question: 'Does ARTH Medical Centre have a physical diagnostic centre?', answer: 'Yes! You can either book online for home collection or walk into our diagnostic centre for testing. Our centre is equipped with advanced automated equipment and certified lab professionals to ensure accurate results.' },
  { id: 'q3', question: 'What are the service hours for at-home collection?', answer: 'At-home collection is available between 6:00 AM and 9:00 PM via our website or WhatsApp. If you prefer visiting in person, our collection centre is open from 7:00 AM to 8:00 PM on all days including Sundays.' },
  { id: 'q4', question: 'Can I cancel or reschedule a booking?', answer: 'Yes. Simply connect with us on WhatsApp or call our support number and our team will assist you with cancellation or rescheduling at no extra charge, provided you notify us at least 2 hours before the scheduled collection time.' },
  { id: 'q5', question: 'How will I receive my test reports?', answer: 'Your doctor-verified reports will be delivered via WhatsApp and email within 6 hours of sample collection for most tests. You can also access all your reports anytime through our patient portal. Hard copies are available on request.' },
  { id: 'q6', question: 'Are the phlebotomists trained and certified?', answer: 'Absolutely! All our phlebotomists undergo 100+ hours of specialized training and are certified professionals. They are background-verified, uniformed, and equipped with sterile single-use collection kits to ensure your safety and comfort.' },
  { id: 'q7', question: 'What payment methods are accepted?', answer: 'We accept cash payment directly to the phlebotomist at home or at the counter. No online payment is required — simple, safe, and convenient.' },
];

export default function FAQSection() {
  const [openId, setOpenId] = useState<string | null>('q1');

  return (
    <section className="py-12 bg-white">
      <div className="container-inner">
        <div className="flex flex-col md:flex-row gap-10">
          {/* Left */}
          <div className="md:w-80 flex-shrink-0">
            <div className="section-badge-blue mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
              FAQ
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0a0a0f] mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#8a8aaa] leading-relaxed mb-4 font-medium">
              <strong className="text-[#0a0a0f]">ARTH Medical Centre</strong> brings the accuracy of a world-class diagnostic lab straight to your home. Certified advanced labs, every test delivered with reliability and precision.
            </p>
            <p className="text-sm text-[#8a8aaa] leading-relaxed mb-6 font-medium">
              From routine blood tests to specialised health panels — premium healthcare accessible, convenient, and fast. Trusted by <strong className="text-[#0a0a0f]">50,000+ patients</strong>.
            </p>
            <div className="rounded-2xl p-4"
              style={{ background: 'linear-gradient(135deg, #f0f4ff, #e8eeff)', border: '1.5px solid #dce6ff' }}>
              <div className="text-sm font-black mb-1" style={{ color: '#1a3fdb' }}>Still have questions?</div>
              <p className="text-xs text-[#8a8aaa] mb-3 font-medium">Our support team is available 7 days a week to help you.</p>
              <a href="https://wa.me/917777873333?text=Hi, I have a question"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white text-xs font-black px-4 py-2 rounded-lg transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #1a3fdb, #0d2280)', boxShadow: '0 4px 12px rgba(26,63,219,0.3)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Chat with Us
              </a>
            </div>
          </div>

          {/* Right: FAQ accordion */}
          <div className="flex-1 space-y-3">
            {faqs?.map((faq, index) => (
              <div key={faq?.id} className="faq-item">
                <button
                  onClick={() => setOpenId(prev => prev === faq?.id ? null : faq?.id)}
                  className="w-full flex items-start justify-between gap-4 p-4 text-left"
                  aria-expanded={openId === faq?.id}>
                  <div className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center mt-0.5"
                      style={{ background: openId === faq?.id ? 'linear-gradient(135deg, #dc1c1c, #a81212)' : 'linear-gradient(135deg, #1a3fdb, #0d2280)' }}>
                      {index + 1}
                    </span>
                    <h3 className="text-sm font-bold text-[#0a0a0f] leading-snug">{faq?.question}</h3>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                    className={`flex-shrink-0 transition-transform duration-300 mt-0.5 ${openId === faq?.id ? 'rotate-180' : ''}`}>
                    <path d="M19 9l-7 7-7-7" stroke={openId === faq?.id ? '#dc1c1c' : '#8a8aaa'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                {openId === faq?.id && (
                  <div className="px-4 pb-4">
                    <div className="pl-9">
                      <p className="text-sm text-[#5a6080] leading-relaxed font-medium">{faq?.answer}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
