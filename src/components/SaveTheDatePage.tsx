import { useCallback, useEffect, useRef, useState } from 'react';
import { INVITE_DATA } from '../data/invite';
import { gsap, useGSAP } from '../lib/gsap';
import { PeelDate } from './PeelDate';
import { SafeImage } from './SafeImage';

interface SaveTheDatePageProps {
  isActive: boolean;
  isTurning: boolean;
  prefersReducedMotion: boolean;
  dateRevealed: boolean;
  onRevealDate: () => void;
}

interface TimeRemaining {
  done: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// 40 red & marigold petals for the single 2.5s reveal burst
const REVEAL_BURST_PETALS = Array.from({ length: 40 }, (_, i) => {
  const angle = (i / 40) * Math.PI * 2 + (i % 3) * 0.18;
  const dist = 95 + (i % 5) * 48;
  return {
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist * 0.65,
    rot: (i % 2 === 0 ? 1 : -1) * (140 + (i % 6) * 45),
    scale: 0.7 + (i % 4) * 0.18,
    delay: (i % 5) * 0.05,
    isMarigold: i % 2 === 1,
  };
});

function computeRemaining(): TimeRemaining {
  const targetMs = Date.parse(INVITE_DATA.celebration.isoStart);
  const diff = targetMs - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { done: false, days, hours, minutes, seconds };
}

function RollingNumber({
  value,
  label,
  prefersReducedMotion,
}: {
  value: number;
  label: string;
  prefersReducedMotion: boolean;
}) {
  const numRef = useRef<HTMLSpanElement>(null);
  const formatted = String(value).padStart(2, '0');

  useGSAP(
    () => {
      if (!numRef.current || prefersReducedMotion) return;
      gsap.fromTo(
        numRef.current,
        { y: -10 },
        { y: 0, duration: 0.28, ease: 'power2.out' }
      );
    },
    { scope: numRef, dependencies: [formatted, prefersReducedMotion] }
  );

  return (
    <div className="flex flex-col items-center rounded-lg border border-gold/40 bg-ivory/85 px-2.5 py-2 shadow-sm">
      <div className="overflow-hidden">
        <span
          ref={numRef}
          className="inline-block font-heading text-xl font-bold tabular-nums text-maroon"
        >
          {formatted}
        </span>
      </div>
      <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/70">
        {label}
      </span>
    </div>
  );
}

function downloadIcsFile() {
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RajeshAndSunita//25thAnniversary//EN',
    'BEGIN:VEVENT',
    'UID:rajesh-sunita-25th-anniversary@invite',
    'DTSTAMP:20261230T000000Z',
    'DTSTART:20270214T133000Z',
    'DTEND:20270214T170000Z',
    `SUMMARY:${INVITE_DATA.couple.displayNames} - ${INVITE_DATA.couple.milestone}`,
    `LOCATION:${INVITE_DATA.celebration.venueFull}`,
    `DESCRIPTION:Join us to celebrate 25 years of ${INVITE_DATA.couple.displayNames}.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rajesh-sunita-25th-anniversary.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SaveTheDatePage({
  isActive,
  prefersReducedMotion,
  dateRevealed,
  onRevealDate,
}: SaveTheDatePageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const burstPetalRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    computeRemaining()
  );
  const [burstKey, setBurstKey] = useState(0);
  const [showBurst, setShowBurst] = useState(false);

  const revealed = dateRevealed;

  // Live countdown tick while page is active
  useEffect(() => {
    setRemaining(computeRemaining());
    if (!isActive) return;
    const id = window.setInterval(() => {
      setRemaining(computeRemaining());
    }, 1000);
    return () => window.clearInterval(id);
  }, [isActive]);

  // Remove burst petals immediately when leaving the page or resetting reveal
  useEffect(() => {
    if (!isActive || !revealed) {
      setShowBurst(false);
    }
  }, [isActive, revealed]);

  const handleReveal = useCallback(
    (fromUserInteraction: boolean) => {
      onRevealDate();
      if (fromUserInteraction && !prefersReducedMotion) {
        setShowBurst(true);
        setBurstKey((k) => k + 1);
      }
    },
    [onRevealDate, prefersReducedMotion]
  );

  // Single 2.5s petal burst on reveal, then remove petals
  useGSAP(
    () => {
      if (!showBurst || burstKey === 0 || prefersReducedMotion || !isActive) {
        return;
      }
      const burstEls = burstPetalRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      if (burstEls.length === 0) return;

      const tl = gsap.timeline({
        onComplete: () => {
          setShowBurst(false);
        },
      });

      burstEls.forEach((el, idx) => {
        const cfg = REVEAL_BURST_PETALS[idx];
        gsap.set(el, {
          x: 0,
          y: 0,
          scale: 0.25,
          rotation: 0,
          autoAlpha: 0,
        });
        tl.to(
          el,
          {
            x: cfg.tx,
            y: cfg.ty,
            rotation: cfg.rot,
            scale: cfg.scale,
            autoAlpha: 0.95,
            duration: 0.9,
            ease: 'power2.out',
          },
          cfg.delay
        ).to(
          el,
          {
            y: 500,
            autoAlpha: 0,
            duration: 1.4,
            ease: 'power1.in',
          },
          cfg.delay + 0.85
        );
      });

      return () => {
        tl.kill();
        gsap.killTweensOf(burstEls);
      };
    },
    {
      scope: rootRef,
      dependencies: [showBurst, burstKey, isActive, prefersReducedMotion],
    }
  );

  return (
    <section
      ref={rootRef}
      aria-label="Page 6 of 7: Save the Date"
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

      {/* 40 red & marigold reveal burst petals (2.5s, removed after complete) */}
      {showBurst && isActive && !prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden">
          {REVEAL_BURST_PETALS.map((cfg, idx) => (
            <div
              key={idx}
              ref={(el) => {
                burstPetalRefs.current[idx] = el;
              }}
              style={{ top: '305px' }}
              className="absolute h-4 w-3 opacity-0"
            >
              <div
                className={`h-full w-full rounded-[65%_35%_65%_35%] shadow-sm ${
                  cfg.isMarigold
                    ? 'bg-gradient-to-br from-[#F4A62A] to-[#D96B16]'
                    : 'bg-gradient-to-br from-[#A61C34] to-[#5A1526]'
                }`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Fixed-position layout on the 390 x 700 artboard (nothing moves on reveal) */}
      <div className="relative z-20 h-full w-full text-center">
        {/* 75px: CELEBRATE WITH US + couple names */}
        <div className="absolute inset-x-6 top-[75px]">
          <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.24em] text-maroon/75">
            CELEBRATE WITH US
          </span>
          <h2 className="mt-1 font-couple text-[34px] leading-tight text-maroon">
            {INVITE_DATA.couple.displayNames}
          </h2>
        </div>

        {/* 185px: MARK YOUR CALENDAR + SAVE THE DATE */}
        <div className="absolute inset-x-6 top-[185px]">
          <span className="block font-heading text-[10px] font-semibold uppercase tracking-[0.24em] text-maroon/80">
            MARK YOUR CALENDAR
          </span>
          <h3 className="mt-0.5 font-heading text-lg font-semibold tracking-[0.06em] text-maroon">
            SAVE THE DATE
          </h3>
        </div>

        {/* 250px: peel strip, 320 x 110px */}
        <div className="absolute left-1/2 top-[250px] -translate-x-1/2">
          <PeelDate
            isActive={isActive}
            revealed={revealed}
            prefersReducedMotion={prefersReducedMotion}
            onReveal={handleReveal}
          />
        </div>

        {/* 385px: Add to calendar button (rendered & CSS-faded when revealed) */}
        <div
          className={`absolute inset-x-6 top-[385px] flex justify-center transition-opacity duration-500 ${
            revealed ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {revealed && (
            <button
              type="button"
              onClick={downloadIcsFile}
              className="rounded-full border border-maroon/30 bg-ivory/95 px-5 py-1.5 text-xs font-semibold text-maroon shadow-sm transition-colors hover:bg-ivory"
            >
              Add to calendar
            </button>
          )}
        </div>

        {/* 450px BEFORE REVEAL: soft prompt with animated arrow */}
        <div
          aria-hidden={revealed}
          className={`absolute inset-x-6 top-[450px] flex flex-col items-center justify-center transition-opacity duration-300 ${
            revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <p className="font-heading text-sm italic text-maroon/80">
            Swipe the paper to see our big day
          </p>
          <span
            aria-hidden="true"
            className={`mt-2 inline-block font-heading text-lg text-gold ${
              prefersReducedMotion ? '' : 'animate-pulse'
            }`}
          >
            →
          </span>
        </div>

        {/* 450px AFTER REVEAL: Counting down to our special day + 4 countdown boxes */}
        <div
          aria-hidden={!revealed}
          className={`absolute inset-x-6 top-[450px] transition-opacity duration-500 ${
            revealed ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {revealed && (
            <>
              <p className="mb-2 text-xs font-medium tracking-[0.04em] text-ink/75">
                Counting down to our special day
              </p>

              {remaining.done ? (
                <div className="rounded-xl border border-gold/50 bg-ivory/90 px-4 py-3 shadow-sm">
                  <p className="font-heading text-base font-semibold text-maroon">
                    {INVITE_DATA.celebration.celebrationBegunText}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  <RollingNumber
                    value={remaining.days}
                    label="Days"
                    prefersReducedMotion={prefersReducedMotion}
                  />
                  <RollingNumber
                    value={remaining.hours}
                    label="Hrs"
                    prefersReducedMotion={prefersReducedMotion}
                  />
                  <RollingNumber
                    value={remaining.minutes}
                    label="Min"
                    prefersReducedMotion={prefersReducedMotion}
                  />
                  <RollingNumber
                    value={remaining.seconds}
                    label="Sec"
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              )}
            </>
          )}
        </div>

        {/* 580px: Open your invitation */}
        <div
          aria-hidden={!revealed}
          className={`absolute inset-x-6 top-[580px] transition-opacity duration-500 ${
            revealed ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {revealed && (
            <p className="font-heading text-xs font-medium italic tracking-[0.06em] text-maroon/85">
              Open your invitation
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
