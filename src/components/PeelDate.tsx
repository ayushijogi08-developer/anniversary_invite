import { useCallback, useEffect, useRef, useState } from 'react';
import { INVITE_DATA } from '../data/invite';
import { Draggable, gsap, useGSAP } from '../lib/gsap';

export const PEEL_STRIP_WIDTH = 320;
export const PEEL_STRIP_HEIGHT = 110;

// Irregular torn top and bottom edge path on a 320x110 viewBox
const TORN_STRIP_PATH =
  'M 2 6 L 22 3 L 40 7 L 62 2 L 84 6 L 106 3 L 128 7 L 152 2 L 176 6 L 198 3 L 222 7 L 246 2 L 270 6 L 294 3 L 318 6 ' +
  'L 319 104 L 296 107 L 274 103 L 250 108 L 226 104 L 202 107 L 178 103 L 154 108 L 130 104 L 108 107 L 84 103 L 60 108 L 36 104 L 14 107 L 1 103 Z';

interface PeelDateProps {
  isActive: boolean;
  revealed: boolean;
  prefersReducedMotion: boolean;
  onReveal: (fromUserInteraction: boolean) => void;
}

export function PeelDate({
  isActive,
  revealed,
  prefersReducedMotion,
  onReveal,
}: PeelDateProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const proxyRef = useRef<HTMLDivElement>(null);

  const progressObjRef = useRef({ value: revealed ? 1 : 0 });
  const [progress, setProgress] = useState<number>(revealed ? 1 : 0);
  const [hasTouched, setHasTouched] = useState<boolean>(revealed);
  const hintTlRef = useRef<gsap.core.Timeline | null>(null);
  const snapTweenRef = useRef<gsap.core.Tween | null>(null);
  const draggableRef = useRef<Draggable[] | null>(null);
  const revealedRef = useRef(revealed);
  const onRevealRef = useRef(onReveal);
  revealedRef.current = revealed;
  onRevealRef.current = onReveal;

  const applyProgress = useCallback((p: number) => {
    const clamped = Math.min(1, Math.max(0, p));
    progressObjRef.current.value = clamped;
    setProgress(clamped);
  }, []);

  const finishReveal = useCallback(
    (animateToEnd: boolean) => {
      if (revealedRef.current) return;
      revealedRef.current = true;
      hintTlRef.current?.kill();
      snapTweenRef.current?.kill();
      setHasTouched(true);
      onRevealRef.current(true);

      if (prefersReducedMotion || !animateToEnd) {
        applyProgress(1);
        if (proxyRef.current) {
          gsap.set(proxyRef.current, { x: PEEL_STRIP_WIDTH });
        }
        return;
      }

      snapTweenRef.current = gsap.to(progressObjRef.current, {
        value: 1,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          setProgress(progressObjRef.current.value);
          if (proxyRef.current) {
            gsap.set(proxyRef.current, {
              x: progressObjRef.current.value * PEEL_STRIP_WIDTH,
            });
          }
        },
      });
    },
    [applyProgress, prefersReducedMotion]
  );

  // Sync when revealed resets (e.g. "Read again") or is already true on mount
  useEffect(() => {
    if (!revealed) {
      hintTlRef.current?.kill();
      snapTweenRef.current?.kill();
      setHasTouched(false);
      applyProgress(0);
      if (proxyRef.current) {
        gsap.set(proxyRef.current, { x: 0 });
      }
      draggableRef.current?.[0]?.enable();
    } else {
      applyProgress(1);
      if (proxyRef.current) {
        gsap.set(proxyRef.current, { x: PEEL_STRIP_WIDTH });
      }
      draggableRef.current?.[0]?.disable();
    }
  }, [revealed, applyProgress]);

  // Setup GSAP Draggable + InertiaPlugin on the strip
  useGSAP(
    () => {
      const proxy = proxyRef.current;
      if (!proxy) return;

      const syncFromProxy = () => {
        if (revealedRef.current) return;
        const x = Number(gsap.getProperty(proxy, 'x')) || 0;
        applyProgress(x / PEEL_STRIP_WIDTH);
      };

      const settleAfterDrag = () => {
        if (revealedRef.current) return;
        const p = progressObjRef.current.value;
        if (p >= 0.45) {
          finishReveal(true);
        } else {
          snapTweenRef.current?.kill();
          snapTweenRef.current = gsap.to(progressObjRef.current, {
            value: 0,
            duration: 0.5,
            ease: 'power2.out',
            onUpdate: () => {
              setProgress(progressObjRef.current.value);
              gsap.set(proxy, {
                x: progressObjRef.current.value * PEEL_STRIP_WIDTH,
              });
            },
          });
        }
      };

      draggableRef.current = Draggable.create(proxy, {
        type: 'x',
        bounds: { minX: 0, maxX: PEEL_STRIP_WIDTH },
        inertia: true,
        minimumMovement: 4,
        dragClickables: true,
        onPress: function (e: Event) {
          e.stopPropagation();
          hintTlRef.current?.kill();
          snapTweenRef.current?.kill();
          setHasTouched(true);
        },
        onDrag: syncFromProxy,
        onThrowUpdate: syncFromProxy,
        onDragEnd: function () {
          if (revealedRef.current) return;
          if (progressObjRef.current.value >= 0.45) {
            this.tween?.kill();
            finishReveal(true);
            return;
          }
          if (!this.tween) {
            settleAfterDrag();
          }
        },
        onThrowComplete: settleAfterDrag,
        onClick: () => {
          if (!revealedRef.current) {
            finishReveal(true);
          }
        },
      });

      if (revealedRef.current) {
        draggableRef.current[0]?.disable();
      }

      return () => {
        draggableRef.current?.forEach((d) => d.kill());
        draggableRef.current = null;
      };
    },
    { scope: rootRef, dependencies: [applyProgress, finishReveal] }
  );

  // Idle hint: every few seconds before first touch, peel 8% and return
  useEffect(() => {
    if (!isActive || hasTouched || revealed || prefersReducedMotion) {
      hintTlRef.current?.kill();
      return;
    }

    const playHint = () => {
      if (revealedRef.current) return;
      hintTlRef.current?.kill();
      const tl = gsap.timeline();
      hintTlRef.current = tl;
      tl.to(progressObjRef.current, {
        value: 0.08,
        duration: 0.45,
        ease: 'power2.out',
        onUpdate: () => setProgress(progressObjRef.current.value),
      }).to(progressObjRef.current, {
        value: 0,
        duration: 0.55,
        ease: 'power2.inOut',
        onUpdate: () => setProgress(progressObjRef.current.value),
      });
    };

    const initialTimer = window.setTimeout(playHint, 1100);
    const intervalId = window.setInterval(playHint, 3800);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      hintTlRef.current?.kill();
    };
  }, [isActive, hasTouched, revealed, prefersReducedMotion]);

  const rollWidth = 18 + progress * 22; // 18px -> 40px
  const rollLeft = Math.min(
    PEEL_STRIP_WIDTH - rollWidth * 0.45,
    progress * PEEL_STRIP_WIDTH
  );
  const showRoll = !prefersReducedMotion && progress > 0.005;

  return (
    <div
      ref={rootRef}
      data-no-page-swipe
      role="button"
      tabIndex={revealed ? -1 : 0}
      aria-label={
        revealed
          ? `Save the date revealed: ${INVITE_DATA.celebration.saveTheDateDay}, ${INVITE_DATA.celebration.saveTheDate}, ${INVITE_DATA.celebration.saveTheDateTime}`
          : 'Swipe right, tap, or press Enter or Space to peel and reveal the date'
      }
      onKeyDown={(e) => {
        if (revealed) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          finishReveal(true);
        }
      }}
      style={{
        width: `${PEEL_STRIP_WIDTH}px`,
        height: `${PEEL_STRIP_HEIGHT}px`,
        touchAction: 'none',
      }}
      className="relative select-none overflow-visible focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
    >
      {/* BOTTOM LAYER: Maroon strip with irregular torn top/bottom edges & thin white fringe */}
      <svg
        viewBox={`0 0 ${PEEL_STRIP_WIDTH} ${PEEL_STRIP_HEIGHT}`}
        className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_8px_18px_rgba(58,26,26,0.22)]"
        aria-hidden="true"
      >
        {/* Thin white torn-paper fringe */}
        <path
          d={TORN_STRIP_PATH}
          fill="#FAF4EA"
          stroke="#FAF4EA"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Maroon torn strip */}
        <path d={TORN_STRIP_PATH} fill="#5A1526" />
      </svg>

      {/* Bottom layer date text centred in ivory */}
      <div className="pointer-events-none relative z-0 flex h-full w-full flex-col items-center justify-center px-6 text-center text-ivory">
        <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-gold">
          {INVITE_DATA.celebration.saveTheDateDay}
        </span>
        <span className="mt-0.5 font-heading text-[24px] font-bold leading-tight tracking-[0.08em] text-ivory">
          {INVITE_DATA.celebration.saveTheDate}
        </span>
        <span className="mt-0.5 text-[11px] italic text-ivory/85">
          {INVITE_DATA.celebration.saveTheDateTime}
        </span>
      </div>

      {/* TOP LAYER: Ivory textured paper clipped from the left as progress moves 0 -> 1 */}
      <div
        style={{
          clipPath: `inset(0 0 0 ${progress * 100}%)`,
          opacity: prefersReducedMotion && revealed ? 0 : 1,
        }}
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[6px] border border-gold/55 shadow-[0_6px_16px_rgba(58,26,26,0.18)] transition-opacity duration-300"
      >
        {/* Ivory textured paper background */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, #F8EFE1 0%, #EFE0C6 52%, #F6EAD6 100%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(201,162,75,0.16) 0px, rgba(201,162,75,0.16) 1px, transparent 1px, transparent 9px)',
          }}
        />

        {/* Slightly curled left edge hint */}
        <div
          className="absolute inset-y-0 left-0 w-3.5"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,252,245,0.95) 0%, rgba(212,190,156,0.55) 60%, transparent 100%)',
          }}
        />

        {/* Gold ornament & SWIPE TO REVEAL */}
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center">
          <svg
            viewBox="0 0 48 12"
            className="mb-1 h-2.5 w-10 text-gold"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 6 Q14 1 24 6 Q34 11 46 6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="24" cy="6" r="2" fill="currentColor" />
          </svg>
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-maroon">
            SWIPE TO REVEAL
          </span>
        </div>
      </div>

      {/* PAPER ROLL at the peel line (grows 18px -> 40px, ivory outer & maroon inner) */}
      {showRoll && (
        <div
          aria-hidden="true"
          style={{
            left: `${rollLeft}px`,
            width: `${rollWidth}px`,
            top: '-2px',
            height: `${PEEL_STRIP_HEIGHT + 4}px`,
            transform: 'translateX(-50%)',
          }}
          className="pointer-events-none absolute z-20 flex overflow-hidden rounded-[999px] shadow-[-8px_0_16px_rgba(30,8,14,0.42),3px_0_8px_rgba(58,26,26,0.2)]"
        >
          {/* Maroon inner side of the curled paper */}
          <div className="h-full w-[24%] bg-gradient-to-r from-[#3D0C18] to-[#5A1526]" />
          {/* Ivory outer face with cylinder shading & curled top/bottom highlights */}
          <div
            className="relative h-full flex-1"
            style={{
              background:
                'linear-gradient(90deg, #C8B08A 0%, #FAF1E2 36%, #EBD9BC 74%, #B59970 100%)',
            }}
          >
            <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-white/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-2 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
      )}

      {/* Invisible Draggable hit-area proxy spanning the strip */}
      <div
        ref={proxyRef}
        className="absolute inset-0 z-30 cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
      />
    </div>
  );
}
