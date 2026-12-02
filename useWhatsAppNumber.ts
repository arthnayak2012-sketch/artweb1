'use client';

import { useEffect, useState } from 'react';
import { getWhatsAppNumberFromServer } from '@/lib/bookingStore';

const DEFAULT_WHATSAPP = '917777873333';
const CACHE_KEY = 'arth_whatsapp_number';

export default function useWhatsAppNumber(): string {
  const [number, setNumber] = useState(DEFAULT_WHATSAPP);

  useEffect(() => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) setNumber(cached);
    } catch {
      // ignore storage errors (iOS private mode)
    }
    let stopped = false;
    const load = () => {
      getWhatsAppNumberFromServer().then(n => {
        if (stopped || !n) return;
        setNumber(n);
        try {
          localStorage.setItem(CACHE_KEY, n);
        } catch {
          // ignore
        }
      });
    };
    load();
    const timer = setInterval(load, 60000);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  return number;
}
