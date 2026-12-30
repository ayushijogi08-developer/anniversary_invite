import { forwardRef, useImperativeHandle, useRef } from 'react';
import { INVITE_DATA } from '../data/invite';
import { gsap, SplitText, useGSAP } from '../lib/gsap';
import { bookAudio } from '../lib/audio';
import { SafeImage } from './SafeImage';

export interface CoverPageHandle {
  playOpen: (onComplete: () => void) => void;
  reset: () => void;
}

interface CoverPageProps {
  isActive: boolean;
  turnToken: number;
  prefersReducedMotion: boolean;
  onOpenBook: () => void;
}

const PETAL_CONFIGS = [
  { x: -120, y: -210, rot: -140, scale: 0.9, delay: 0.05 },
  { x: 110, y: -230, rot: 165, scale: 1.0, delay: 0.08 },
  { x: -155, y: -110, rot: -95, scale: 0.75, delay: 0.1 },
  { x: 145, y: -130, rot: 110, scale: 0.85, delay: 0.12 },
  { x: -135, y: 30, rot: -180, scale: 0.95, delay: 0.06 },
  { x: 160, y: 15, rot: 145, scale: 0.8, delay: 0.09 },
  { x: -105, y: 150, rot: -120, scale: 0.7, delay: 0.14 },
  { x: 125, y: 145, rot: 190, scale: 0.9, delay: 0.11 },
  { x: -55, y: -250, rot: -70, scale: 0.8, delay: 0.07 },
  { x: 45, y: 210, rot: 130, scale: 0.75, delay: 0.15 },
  { x: -175, y: -35, rot: -210, scale: 0.65, delay: 0.13 },
  { x: 180, y: -55, rot: 220, scale: 0.7, delay: 0.16 },
];

export const CoverPage = forwardRef<CoverPageHandle, CoverPageProps>(
  function CoverPage(
    { isActive, turnToken, prefersReducedMotion, onOpenBook },
    ref
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const coverCardRef = useRef<HTMLDivElement>(null);
    const claspRef = useRef<HTMLDivElement>(null);
    const claspGlintRef = useRef<HTMLDivElement>(null);
    const namesRef = useRef<HTMLHeadingElement>(null);
    const sheenRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const petalRefs = useRef<Array<HTMLDivElement | null>>([]);
    const pulseTweenRef = useRef<gsap.core.Tween | null>(null);
    const glintTlRef = useRef<gsap.core.Timeline | null>(null);
    const splitRef = useRef<SplitText | null>(null);

    const resetVisualState = () => {
      pulseTweenRef.current?.kill();
      pulseTweenRef.current = null;
      glintTlRef.current?.kill();
      glintTlRef.current = null;
      splitRef.current?.revert();
      splitRef.current = null;

      if (coverCardRef.current) {
        gsap.set(coverCardRef.current, {
          clearProps: 'transform,opacity',
          scale: 1,
          rotateY: 0,
          autoAlpha: 1,
          transformOrigin: 'left center',
          transformPerspective: 1600,
        });
      }
      if (claspRef.current) {
        gsap.set(claspRef.current, {
          x: 0,
          y: 0,
          rotation: 0,
          autoAlpha: 1,
        });
      }
      if (claspGlintRef.current) {
        gsap.set(claspGlintRef.current, { xPercent: -140, autoAlpha: 0 });
      }
      if (sheenRef.current) {
        gsap.set(sheenRef.current, { xPercent: -140, autoAlpha: 0 });
      }
      if (buttonRef.current) {
        gsap.set(buttonRef.current, { scale: 1, autoAlpha: 1 });
      }
      petalRefs.current.forEach((p) => {
        if (p) gsap.set(p, { x: 0, y: 0, rotation: 0, scale: 0.3, autoAlpha: 0 });
      });
    };

    useImperativeHandle(ref, () => ({
      reset: () => {
        resetVisualState();
      },
      playOpen: (onComplete: () => void) => {
        pulseTweenRef.current?.kill();
        pulseTweenRef.current = null;

        bookAudio.fadeIn(1.6);

        if (prefersReducedMotion) {
          gsap.to(coverCardRef.current, {
            autoAlpha: 0,
            duration: 0.35,
            ease: 'power1.out',
            onComplete,
          });
          return;
        }

        const tl = gsap.timeline({ onComplete });

        // 1. Clasp rotates and slides away (0.4s)
        if (claspRef.current) {
          tl.to(
            claspRef.current,
            {
              rotation: 28,
              x: 72,
              autoAlpha: 0,
              duration: 0.4,
              ease: 'power2.in',
            },
            0
          );
        }

        // 2. Cover swings open with rotateY 0 to -160 around left edge (1.4s, power3.inOut)
        if (coverCardRef.current) {
          gsap.set(coverCardRef.current, {
            transformOrigin: 'left center',
            transformPerspective: 1600,
          });
          tl.to(
            coverCardRef.current,
            {
              rotateY: -160,
              duration: 1.4,
              ease: 'power3.inOut',
            },
            0.15
          );
        }

        // 3. 12 petals burst out
        petalRefs.current.forEach((petal, idx) => {
          if (!petal) return;
          const cfg = PETAL_CONFIGS[idx];
          gsap.set(petal, {
            x: 0,
            y: 0,
            scale: 0.25,
            rotation: 0,
            autoAlpha: 0,
          });
          tl.to(
            petal,
            {
              x: cfg.x,
              y: cfg.y,
              rotation: cfg.rot,
              scale: cfg.scale,
              autoAlpha: 1,
              duration: 0.65,
              ease: 'power2.out',
            },
            0.2 + cfg.delay
          ).to(
            petal,
            {
              y: cfg.y + 70,
              autoAlpha: 0,
              duration: 0.75,
              ease: 'power1.in',
            },
            0.75 + cfg.delay
          );
        });
      },
    }));

    // Entrance animation when Cover is active
    useGSAP(
      () => {
        if (!isActive) {
          resetVisualState();
          return;
        }

        resetVisualState();

        if (prefersReducedMotion) {
          gsap.fromTo(
            coverCardRef.current,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.35, ease: 'power1.out' }
          );
          return;
        }

        const tl = gsap.timeline();

        // Cover rises from scale 0.9 (1s, power3.out)
        if (coverCardRef.current) {
          tl.fromTo(
            coverCardRef.current,
            { scale: 0.9, autoAlpha: 0.6 },
            { scale: 1, autoAlpha: 1, duration: 1, ease: 'power3.out' },
            0
          );
        }

        // Names appear letter by letter with SplitText (stagger 0.04)
        if (namesRef.current) {
          splitRef.current = new SplitText(namesRef.current, { type: 'chars' });
          tl.from(
            splitRef.current.chars,
            {
              autoAlpha: 0,
              y: 12,
              duration: 0.45,
              stagger: 0.04,
              ease: 'power2.out',
            },
            0.25
          );
        }

        // Gold light sweeps across once
        if (sheenRef.current) {
          tl.fromTo(
            sheenRef.current,
            { xPercent: -130, autoAlpha: 0.75 },
            {
              xPercent: 160,
              autoAlpha: 0,
              duration: 1.15,
              ease: 'power2.inOut',
            },
            0.45
          );
        }

        // Button pulses gently
        if (buttonRef.current) {
          tl.fromTo(
            buttonRef.current,
            { autoAlpha: 0, y: 10 },
            { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' },
            0.75
          );
          pulseTweenRef.current = gsap.to(buttonRef.current, {
            scale: 1.045,
            duration: 1.35,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 1.25,
          });
        }

        // Soft gold glint across the clasp every 4s
        if (claspGlintRef.current) {
          glintTlRef.current = gsap
            .timeline({ repeat: -1, repeatDelay: 4, delay: 1.4 })
            .fromTo(
              claspGlintRef.current,
              { xPercent: -140, autoAlpha: 0.85 },
              {
                xPercent: 160,
                autoAlpha: 0,
                duration: 0.9,
                ease: 'power2.inOut',
              }
            );
        }

        return () => {
          tl.kill();
          pulseTweenRef.current?.kill();
          glintTlRef.current?.kill();
          splitRef.current?.revert();
          splitRef.current = null;
        };
      },
      {
        scope: rootRef,
        dependencies: [isActive, turnToken, prefersReducedMotion],
      }
    );

    return (
      <div
        ref={rootRef}
        className="relative h-full w-full overflow-visible"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* 12 Petals layer */}
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
          {PETAL_CONFIGS.map((_, index) => (
            <div
              key={index}
              ref={(el) => {
                petalRefs.current[index] = el;
              }}
              className="absolute h-7 w-7 opacity-0"
            >
              <SafeImage
                src={INVITE_DATA.images.petal}
                alt=""
                fallbackColor="#C9A24B"
                className="h-full w-full object-contain drop-shadow-md"
                fallbackClassName="rounded-full opacity-80"
              />
            </div>
          ))}
        </div>

        {/* Swinging Cover Card */}
        <div
          ref={coverCardRef}
          className="relative h-full w-full rounded-[18px]"
          style={{
            transformStyle: 'preserve-3d',
            transformOrigin: 'left center',
          }}
        >
          {/* Inside of front cover (visible from -90deg to -160deg during swing) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[18px] border border-gold/30 bg-[#4A101E] shadow-2xl"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          />

          {/* Front cover face */}
          <div
            className="relative h-full w-full overflow-hidden rounded-[18px]"
            style={{ backfaceVisibility: 'hidden' }}
          >
            {/* Book cover texture */}
            <SafeImage
              src={INVITE_DATA.images.bookCover}
              alt="Memory book cover"
              fallbackColor="#5A1526"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />

            {/* Book spine & vignette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(18,4,8,0.5) 0%, rgba(18,4,8,0.12) 9%, rgba(0,0,0,0) 88%, rgba(18,4,8,0.3) 100%)',
              }}
            />

            {/* Gold light sweep overlay */}
            <div
              ref={sheenRef}
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-2/3 opacity-0"
              style={{
                background:
                  'linear-gradient(110deg, transparent 0%, rgba(201,162,75,0.08) 35%, rgba(244,231,211,0.38) 50%, rgba(201,162,75,0.08) 65%, transparent 100%)',
                transform: 'skewX(-18deg)',
              }}
            />

            {/* Safe content area well inside ornamental border */}
            <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-10 pt-[100px] pb-[96px] text-center">
              <div className="flex flex-col items-center">
                <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-gold">
                  {INVITE_DATA.couple.milestoneShort}
                </span>
                <div className="mt-3 h-px w-16 bg-gold/60" />
              </div>

              <div className="my-auto flex flex-col items-center px-2">
                <h1
                  ref={namesRef}
                  className="font-couple text-[34px] leading-[1.18] text-gold drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
                >
                  {INVITE_DATA.couple.displayNames}
                </h1>
                <p className="mt-3 font-heading text-xs tracking-[0.16em] text-ivory/85">
                  {INVITE_DATA.couple.weddingDate}
                </p>
              </div>

              <button
                ref={buttonRef}
                type="button"
                onClick={onOpenBook}
                className="rounded-full border border-gold/80 bg-gold px-7 py-3 font-heading text-sm font-semibold tracking-[0.08em] text-maroon shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-colors hover:bg-ivory"
              >
                Open our book
              </button>
            </div>
          </div>

          {/* Clasp overlapping the right edge — larger, brighter, with 4s gold glint */}
          <div
            ref={claspRef}
            className="pointer-events-none absolute -right-3 top-1/2 z-20 -translate-y-1/2 overflow-hidden rounded-l-lg"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <SafeImage
              src={INVITE_DATA.images.clasp}
              alt="Book clasp"
              fallbackColor="#C9A24B"
              className="h-auto w-[116px] object-contain brightness-115 contrast-105 drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]"
              fallbackClassName="h-28 rounded-l-lg border border-gold/75"
            />
            <div
              ref={claspGlintRef}
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-2/3 opacity-0"
              style={{
                background:
                  'linear-gradient(110deg, transparent 0%, rgba(255,244,214,0.65) 50%, transparent 100%)',
                transform: 'skewX(-18deg)',
              }}
            />
          </div>
        </div>
      </div>
    );
  }
);
