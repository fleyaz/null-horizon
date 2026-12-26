'use client';

import { useEffect } from 'react';
import { abyssAudio } from '@/lib/audio/abyssAudio';

export default function TopNav() {
  useEffect(() => {
    abyssAudio.init();
    return () => abyssAudio.dispose();
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 py-4 sm:px-8 sm:py-6">
      <span className="font-display text-lg font-medium leading-none tracking-[0.26em] text-ink sm:text-xl">
        NULL HORIZON
      </span>
    </header>
  );
}
