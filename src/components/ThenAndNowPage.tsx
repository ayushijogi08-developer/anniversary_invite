import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { INVITE_DATA } from '../data/invite';
import { gsap, useGSAP } from '../lib/gsap';
import { SafeImage } from './SafeImage';

interface ThenAndNowPageProps {
  isActive: boolean;
  isTurning: boolean;
  prefersReducedMotion: boolean;
}

export function ThenAndNowPage({
  isActive,
  isTurning,
  prefersReducedMotion,
}: ThenAndNowPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const demoTweenRef = useRef<gsap.core.Timeline | null>(null);

  const [dividerPct, setDividerPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  useGSAP(
    () => {
      const labels = labelsRef.current;
      const frame = frameRef.current;
      if (!labels || !frame) return;

      const resetState = () => {
        demoTweenRef.current?.kill();
        demoTweenRef.current = null;
        gsap.killTweensOf([labels, frame]);
        setIsDragging(false);
        setDividerPct(50);
        // Keep photos and labels visible underneath during page flips
        gsap.set([labels, frame], { autoAlpha: 1 });
      };

      if (!isActive || isTurning) {
        resetState();
        return;
      }

      resetState();

      if (prefersReducedMotion) {
        return;
      }

      // Sweep divider once (20% -> 80% -> 50%) in < 1.2s after the turn
      const proxy = { pct: 50 };
      const tl = gsap.timeline();
      demoTweenRef.current = tl;

      tl.to(proxy, {
        pct: 20,
        duration: 0.22,
        ease: 'power2.out',
        onUpdate: () => setDividerPct(proxy.pct),
      })
        .to(proxy, {
          pct: 80,
          duration: 0.48,
          ease: 'power2.inOut',
          onUpdate: () => setDividerPct(proxy.pct),
        })
        .to(proxy, {
          pct: 50,
          duration: 0.4,
          ease: 'power2.out',
          onUpdate: () => setDividerPct(proxy.pct),
        });

      return () => {
        tl.kill();
        demoTweenRef.current = null;
      };
    },
    {
      scope: rootRef,
      dependencies: [isActive, isTurning, prefersReducedMotion],
    }
  );

  const updateFromClientX = (clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(95, Math.max(5, raw));
    setDividerPct(clamped);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    demoTweenRef.current?.kill();
    demoTweenRef.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.stopPropagation();
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  return (
    <section
      ref={rootRef}
      aria-label="Page 3 of 7: Then and Now"
      className="relative h-full w-full overflow-hidden rounded-[18px]"
    >
      <SafeImage
        src={INVITE_DATA.images.pagePaper}
        alt=""
        fallbackColor="#F4E7D3"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(58,26,26,0.2) 0%, rgba(58,26,26,0.04) 7%, rgba(255,255,255,0) 94%, rgba(58,26,26,0.12) 100%)',
        }}
      />

      {/* Safe content area >= 24px from all artboard edges */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 pt-16 pb-[84px] text-center">
        <div>
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.24em] text-maroon/75">
            Then &amp; Now
          </span>
          <h2 className="mt-1.5 font-heading text-2xl font-semibold text-maroon">
            25 Years Together
          </h2>
        </div>

        {/* Interactive Before/After Slider Frame */}
        <div className="my-auto flex w-full flex-col items-center">
          <div
            ref={frameRef}
            data-photo-slider
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="slider"
            aria-label="Compare 2002 wedding photo and 2027 photo"
            aria-valuemin={5}
            aria-valuemax={95}
            aria-valuenow={Math.round(dividerPct)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.stopPropagation();
                setDividerPct((p) => Math.max(5, p - 5));
              } else if (e.key === 'ArrowRight') {
                e.stopPropagation();
                setDividerPct((p) => Math.min(95, p + 5));
              }
            }}
            className="relative aspect-[3/4] w-[280px] cursor-ew-resize touch-none overflow-hidden rounded-xl border-4 border-ivory bg-maroon/20 shadow-[0_16px_34px_rgba(58,26,26,0.24)]"
          >
            {/* Base layer: Today (2027) */}
            <div className="absolute inset-0">
              <SafeImage
                src={INVITE_DATA.images.photoToday}
                alt={`${INVITE_DATA.couple.displayNames} in ${INVITE_DATA.thenAndNow.nowYear}`}
                fallbackColor="#7A2438"
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Clipped layer: Wedding (2002) — identical size & position, only clip-path moves */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: `inset(0 ${100 - dividerPct}% 0 0)`,
              }}
            >
              <SafeImage
                src={INVITE_DATA.images.photoWedding}
                alt={`${INVITE_DATA.couple.displayNames} in ${INVITE_DATA.thenAndNow.thenYear}`}
                fallbackColor="#5A1526"
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Draggable Gold Divider */}
            <div
              className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
              style={{ left: `${dividerPct}%` }}
            >
              <div className="h-full w-[3px] bg-gold shadow-[0_0_10px_rgba(201,162,75,0.85)]" />
              <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ivory bg-gold text-maroon shadow-md">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <polyline points="9 18 3 12 9 6" />
                  <polyline points="15 6 21 12 15 18" />
                </svg>
              </div>
            </div>

            {/* Year Labels 2002 & 2027 */}
            <div
              ref={labelsRef}
              className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between"
            >
              <span className="rounded-full bg-maroon/80 px-2.5 py-0.5 font-heading text-xs font-semibold text-ivory">
                {INVITE_DATA.thenAndNow.thenYear}
              </span>
              <span className="rounded-full bg-maroon/80 px-2.5 py-0.5 font-heading text-xs font-semibold text-ivory">
                {INVITE_DATA.thenAndNow.nowYear}
              </span>
            </div>
          </div>

          <p className="mt-3 text-xs text-ink/70">
            Drag the gold divider to compare
          </p>
        </div>
      </div>
    </section>
  );
}
