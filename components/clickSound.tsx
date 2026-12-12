'use client'

import { useEffect } from 'react';

const DEFAULT_SOUND = '/sounds/switch_002.ogg';

export default function ClickSound() {
  useEffect(() => {
    const cache = new Map<string, HTMLAudioElement>();

    const play = (src: string) => {
  let base = cache.get(src);

  if (!base) {
    base = new Audio(src);
    base.preload = 'auto';
    cache.set(src, base);
  }

  const copy = base.cloneNode() as HTMLAudioElement;
  copy.volume = 0.2;
  copy.play().catch((err) => console.warn('Sound blocked:', err));
};

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>('button, a, [data-sound]'); // add data sound to things that go clicky :p like data sound as an attribute of an element

      if (!el || el.matches(':disabled')) return;
      if (el.dataset.sound === 'none') return;

      play(el.dataset.sound ?? DEFAULT_SOUND);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return null;
}

//// FIX!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!