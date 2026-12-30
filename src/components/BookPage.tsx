import { useRef } from 'react';
import { INVITE_DATA } from '../data/invite';
import { gsap, useGSAP } from '../lib/gsap';
import { SafeImage } from './SafeImage';

interface BookPageProps {
  pageIndex: number;
  totalPages: number;
  label: string;
  isActive: boolean;
  isTurning: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Memory book page shell (Pages 2-7) on the 390x700 artboard.
 * Plays its own entrance timeline after the page turn completes, and resets when left.
 */
export function BookPage({
  pageIndex,
  totalPages,
  label,
  isActive,
  isTurning,
  prefersReducedMotion,
}: BookPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = contentRef.current;
      if (!el) return;

      // Reset when page is left
      if (!isActive) {
        gsap.killTweensOf(el);
        gsap.set(el, { autoAlpha: 0, y: prefersReducedMotion ? 0 : 12 });
        return;
      }

      // Wait until the page turn finishes before playing this page's timeline
      if (isTurning) return;

      const tl = gsap.timeline();
      if (prefersReducedMotion) {
        tl.fromTo(
          el,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.28, ease: 'power1.out' }
        );
      } else {
        tl.fromTo(
          el,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }
        );
      }

      return () => {
        tl.kill();
      };
    },
    {
      scope: rootRef,
      dependencies: [isActive, isTurning, prefersReducedMotion],
    }
  );

  return (
    <section
      ref={rootRef}
      aria-label={`Page ${pageIndex + 1} of ${totalPages}: ${label}`}
      className="relative h-full w-full overflow-hidden rounded-[18px]"
    >
      {/* Page paper texture with ivory fallback */}
      <SafeImage
        src={INVITE_DATA.images.pagePaper}
        alt=""
        fallbackColor="#F4E7D3"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Subtle book spine & edge shading */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(58,26,26,0.2) 0%, rgba(58,26,26,0.04) 7%, rgba(255,255,255,0) 94%, rgba(58,26,26,0.12) 100%)',
        }}
      />

      {/* Inner safe area: >= 24px from every artboard edge */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 pt-14 pb-[84px]">
        <div
          ref={contentRef}
          className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-gold/35 bg-ivory/35 p-6 text-center text-ink opacity-0"
        >
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-maroon/80">
            Page {pageIndex + 1} of {totalPages}
          </span>
          <h2 className="mt-2 font-heading text-2xl font-semibold text-maroon">
            {label}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink/70">
            Empty page foundation
          </p>
        </div>
      </div>
    </section>
  );
}
