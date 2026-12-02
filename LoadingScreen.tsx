'use client';

import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  minDuration?: number;
}

export default function LoadingScreen({ minDuration = 600 }: LoadingScreenProps) {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    // Skip loading screen if already shown this session
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('arth_loaded')) {
        setVisible(false);
        return;
      }
    } catch (_) {}

    const duration = Math.min(minDuration, 250);

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) { clearInterval(interval); return 90; }
        return prev + Math.random() * 40;
      });
    }, 60);

    const dismiss = () => {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setFadeOut(true);
        setTimeout(() => {
          setVisible(false);
          try {
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem('arth_loaded', '1');
            }
          } catch (_) {}
        }, 200);
      }, 50);
    };

    const timer = setTimeout(dismiss, duration);

    // Hard safety fallback — always dismiss after 1 second no matter what
    const safetyTimer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setVisible(false), 200);
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearTimeout(safetyTimer);
      clearInterval(interval);
    };
  }, [mounted, minDuration]);

  if (!mounted || !visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #050d2e 0%, #0d2280 55%, #1a3fdb 100%)',
        opacity: fadeOut ? 0 : 1,
        transition: 'opacity 0.4s cubic-bezier(0.4,0,0.2,1)',
        pointerEvents: fadeOut ? 'none' : 'all',
      }}
    >
      {/* Background decorative circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #dc1c1c, transparent)' }} />
        <div className="absolute bottom-[-15%] left-[-10%] w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #3b5ef5, transparent)' }} />
      </div>

      <div className="relative flex flex-col items-center gap-6 px-8">
        {/* Logo container */}
        <div className="relative">
          {/* Outer ring pulse */}
          <div className="absolute inset-0 rounded-2xl"
            style={{
              background: 'rgba(220,28,28,0.3)',
              animation: 'arthPing 1.5s cubic-bezier(0,0,0.2,1) infinite',
              borderRadius: '20px',
            }} />
          {/* Logo box */}
          <div
            className="relative w-24 h-24 rounded-2xl flex items-center justify-center"
            style={{
              background: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(16px)',
              border: '2px solid rgba(255,255,255,0.25)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            }}
          >
            {/* Medical cross */}
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
              <rect x="20" y="6" width="12" height="40" rx="4" fill="white" />
              <rect x="6" y="20" width="40" height="12" rx="4" fill="white" />
              <rect x="20" y="6" width="12" height="40" rx="4" fill="url(#crossGrad)" opacity="0.3" />
              <defs>
                <linearGradient id="crossGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#dc1c1c" />
                  <stop offset="1" stopColor="#ff4444" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Brand text */}
        <div className="text-center">
          <div className="text-white text-3xl font-black tracking-widest" style={{ letterSpacing: '0.12em' }}>
            ARTH
          </div>
          <div className="text-white/70 text-sm font-bold tracking-[0.25em] uppercase mt-1">
            Medical Centre
          </div>
          <div className="text-white/40 text-xs font-medium mt-2 tracking-wide">
            Trusted Diagnostics · Karwar, Karnataka
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-56 h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${Math.min(progress, 100)}%`,
              background: 'linear-gradient(90deg, #dc1c1c, #ff4444)',
            }}
          />
        </div>

        {/* Dots */}
        <div className="flex items-center gap-2.5">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-white"
              style={{
                animation: `arthPulse 1.4s ease-in-out ${i * 0.18}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
