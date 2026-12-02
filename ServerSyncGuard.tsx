'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { syncAllFromServer } from '@/lib/bookingStore';

const BYPASS = ['/admin', '/staff', '/maintenance', '/login'];

// Renders nothing. Keeps every device in sync with the server:
//  - pulls admin changes (tests, packages, coupons, settings) every 20s and on tab focus
//  - sends visitors to /maintenance the moment the admin flips the kill switch
export default function ServerSyncGuard() {
  const pathname = usePathname();

  useEffect(() => {
    let stopped = false;
    const bypass = BYPASS?.some(p => pathname?.startsWith(p));

    const checkKillSwitch = async () => {
      if (bypass) return;
      try {
        const res = await fetch(`/api/maintenance?_=${Date.now()}`, { cache: 'no-store' });
        if (!res?.ok) return;
        const data = await res?.json();
        if (!stopped && data?.enabled === true) {
          window.location?.replace('/maintenance');
        }
      } catch {
        // ignore network errors
      }
    };

    const tick = () => {
      if (document.visibilityState === 'hidden') return;
      checkKillSwitch();
      if (!pathname?.startsWith('/admin')) {
        syncAllFromServer()?.catch(() => {});
      }
    };

    tick();
    const interval = setInterval(tick, 20000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      stopped = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [pathname]);

  return null;
}
