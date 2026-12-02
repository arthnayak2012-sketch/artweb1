'use client';

import React from 'react';
import Link from 'next/link';

const reasons = [
  {
    icon: '⚡',
    title: 'Fast Report Delivery',
    description: 'Most reports delivered within 24 hours. Urgent reports processed on priority for quick results.',
    accent: 'blue',
    span: 'col-span-1',
  },
  {
    icon: '🏠',
    title: 'Home Blood Collection',
    description: 'Our trained phlebotomists visit your home to collect blood samples. No travel needed — within 7 km radius.',
    accent: 'red',
    span: 'col-span-1',
  },
  {
    icon: '🔬',
    title: 'First Automated Lab in Karwar',
    description: 'Fully automated & interfaced most modern laboratory — first of its kind in Karwar — for precise, reliable diagnostics with bi-directional LIS.',
    accent: 'blue',
    span: 'col-span-1 md:col-span-2',
  },
  {
    icon: '⭐',
    title: 'Rated 4.4★ on JustDial',
    description: "Trusted by 292+ patients with a 4.4-star rating on JustDial. Karwar's most reviewed diagnostic centre.",
    accent: 'red',
    span: 'col-span-1',
  },
  {
    icon: '💵',
    title: 'Cash on Delivery Only',
    description: 'Pay directly in cash to the phlebotomist at home or at the counter. No online payment required.',
    accent: 'blue',
    span: 'col-span-1',
  },
  {
    icon: '💰',
    title: 'Transparent Pricing',
    description: 'No hidden charges. Tests starting from just ₹40. Quality diagnostic care at fair, affordable prices.',
    accent: 'red',
    span: 'col-span-1',
  },
];

const stats = [
  { value: '292+', label: 'Patient Reviews', icon: '👥', accent: 'blue' },
  { value: '4.4★', label: 'JustDial Rating', icon: '⭐', accent: 'red' },
  { value: 'Since 2012', label: 'Trusted Centre', icon: '🏥', accent: 'blue' },
  { value: '₹40', label: 'Tests From', icon: '💰', accent: 'red' },
];

export default function WhyChooseUs() {
  return (
    <section className="py-14 bg-white overflow-hidden">
      <div className="container-inner">
        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div
            style={{
              animation: 'fadeSlideUp 0.6s ease both',
            }}
          >
            <div className="section-badge-blue mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1a3fdb]" />
              Why Choose Us
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0a0a0f]">
              Karwar&apos;s most trusted<br />diagnostic centre
            </h2>
          </div>
          <p className="text-sm text-[#8a8aaa] max-w-xs leading-relaxed font-medium"
            style={{ animation: 'fadeSlideUp 0.6s ease 0.1s both' }}>
            Combining clinical accuracy with patient convenience since 2012 — healthcare that puts you first.
          </p>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {stats?.map((stat, i) => (
            <div key={stat?.label}
              className="rounded-2xl p-4 text-center cursor-default"
              style={{
                background: stat?.accent === 'blue' ? 'linear-gradient(135deg, #f0f4ff, #e8eeff)' : 'linear-gradient(135deg, #fff0f0, #ffe8e8)',
                border: `1.5px solid ${stat?.accent === 'blue' ? '#dce6ff' : '#ffd0d0'}`,
                animation: `fadeSlideUp 0.5s ease ${0.1 + i * 0.08}s both`,
                transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px) scale(1.04)';
                (e.currentTarget as HTMLDivElement).style.boxShadow = '0 12px 32px rgba(0,0,0,0.10)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.transform = '';
                (e.currentTarget as HTMLDivElement).style.boxShadow = '';
              }}
            >
              <div className="text-2xl mb-1.5">{stat?.icon}</div>
              <div className="text-xl font-black mb-0.5"
                style={{ color: stat?.accent === 'blue' ? '#1a3fdb' : '#dc1c1c' }}>
                {stat?.value}
              </div>
              <div className="text-xs font-semibold text-[#8a8aaa]">{stat?.label}</div>
            </div>
          ))}
        </div>

        {/* Reasons bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {reasons?.map((reason, i) => (
            <div key={reason?.title}
              className={`${reason?.span} rounded-2xl p-5 flex gap-4`}
              style={{
                background: reason?.accent === 'blue' ? '#f0f4ff' : '#fff0f0',
                border: `1.5px solid ${reason?.accent === 'blue' ? '#dce6ff' : '#ffd0d0'}`,
                animation: `fadeSlideUp 0.5s ease ${0.2 + i * 0.07}s both`,
                transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px) scale(1.01)';
                (e.currentTarget as HTMLDivElement).style.boxShadow = '0 10px 28px rgba(0,0,0,0.08)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.transform = '';
                (e.currentTarget as HTMLDivElement).style.boxShadow = '';
              }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 bg-white"
                style={{ boxShadow: `0 2px 8px ${reason?.accent === 'blue' ? 'rgba(26,63,219,0.12)' : 'rgba(220,28,28,0.12)'}` }}>
                {reason?.icon}
              </div>
              <div>
                <h3 className="text-sm font-black text-[#0a0a0f] mb-1.5">{reason?.title}</h3>
                <p className="text-xs text-[#5a6080] leading-relaxed font-medium">{reason?.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA strip */}
        <div className="rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4"
          style={{
            background: 'linear-gradient(135deg, #050d2e 0%, #0d2280 50%, #1a3fdb 100%)',
            animation: 'fadeSlideUp 0.6s ease 0.5s both',
          }}>
          <div>
            <h3 className="text-lg font-black text-white mb-1">Ready to book your test?</h3>
            <p className="text-white/60 text-sm font-medium">Home collection available · Cash on delivery · Reports within 24 hours</p>
          </div>
          <div className="flex gap-3 flex-shrink-0">
            <Link href="/book-collection"
              className="bg-white text-sm font-black px-5 py-2.5 rounded-xl transition-all"
              style={{
                color: '#1a3fdb',
                boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                transition: 'transform 0.2s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.2s ease',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1.06)';
                (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.2)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLAnchorElement).style.transform = '';
                (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 4px 14px rgba(0,0,0,0.15)';
              }}
            >
              Book Home Collection
            </Link>
            <a href="tel:7777873333"
              className="text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-all"
              style={{ border: '1.5px solid rgba(255,255,255,0.3)' }}>
              Call Now
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
