import { useEffect, useRef, useState } from 'react';
import { INVITE_DATA } from '../data/invite';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { gsap, useGSAP } from '../lib/gsap';

const INITIAL_ASSETS = [
  INVITE_DATA.images.tableBg,
  INVITE_DATA.images.bookCover,
  INVITE_DATA.images.clasp,
  INVITE_DATA.images.pagePaper,
];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function Preloader() {
  const [done, setDone] = useState(false);
  const [readyToFade, setReadyToFade] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let cancelled = false;
    const minDelay = new Promise<void>((r) => window.setTimeout(r, 450));
    const maxTimeout = new Promise<void>((r) => window.setTimeout(r, 1400));
    const assetsLoaded = Promise.all(INITIAL_ASSETS.map(preloadImage));

    Promise.race([Promise.all([assetsLoaded, minDelay]), maxTimeout]).then(
      () => {
        if (!cancelled) setReadyToFade(true);
      }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  useGSAP(
    () => {
      if (!readyToFade || !overlayRef.current) return;
      gsap.to(overlayRef.current, {
        autoAlpha: 0,
        duration: prefersReducedMotion ? 0.15 : 0.4,
        ease: 'power2.out',
        onComplete: () => setDone(true),
      });
    },
    { scope: overlayRef, dependencies: [readyToFade, prefersReducedMotion] }
  );

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      aria-label="Loading memory book"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-maroon text-ivory"
    >
      <p className="font-couple text-4xl text-gold">
        {INVITE_DATA.couple.displayNames}
      </p>
      <p className="mt-2 font-heading text-xs uppercase tracking-[0.28em] text-ivory/75">
        {INVITE_DATA.couple.milestoneShort}
      </p>
    </div>
  );
}
