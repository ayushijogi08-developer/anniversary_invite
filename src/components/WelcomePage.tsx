import { useRef } from 'react';
import { INVITE_DATA } from '../data/invite';
import { gsap, useGSAP } from '../lib/gsap';
import { SafeImage } from './SafeImage';

interface WelcomePageProps {
  isActive: boolean;
  isTurning: boolean;
  prefersReducedMotion: boolean;
}

export function WelcomePage({
  isActive,
  isTurning,
  prefersReducedMotion,
}: WelcomePageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const photoFrameRef = useRef<HTMLDivElement>(null);
  const tapeLeftRef = useRef<HTMLDivElement>(null);
  const tapeRightRef = useRef<HTMLDivElement>(null);
  const flowersRef = useRef<HTMLDivElement>(null);
  const swayTweenRef = useRef<gsap.core.Tween | null>(null);

  useGSAP(
    () => {
      const heading = headingRef.current;
      const underline = underlinePathRef.current;
      const frame = photoFrameRef.current;
      const tapeL = tapeLeftRef.current;
      const tapeR = tapeRightRef.current;
      const flowers = flowersRef.current;

      if (!heading || !underline || !frame || !tapeL || !tapeR || !flowers) {
        return;
      }

      const resetState = () => {
        swayTweenRef.current?.kill();
        swayTweenRef.current = null;
        gsap.killTweensOf([heading, underline, frame, tapeL, tapeR, flowers]);

        // Keep heading, photo, and corner flower visible underneath during page flips
        gsap.set(heading, { autoAlpha: 1, y: 0 });
        gsap.set(frame, { autoAlpha: 1, y: 0, rotation: -2, scale: 1 });
        gsap.set(flowers, { autoAlpha: 1, rotation: -90 });

        if (prefersReducedMotion) {
          gsap.set(underline, { drawSVG: '100%' });
          gsap.set([tapeL, tapeR], { autoAlpha: 1, scale: 1, rotation: 0 });
        } else {
          gsap.set(underline, { drawSVG: '0%' });
          gsap.set([tapeL, tapeR], { autoAlpha: 0, scale: 1.18 });
        }
      };

      if (!isActive || isTurning) {
        resetState();
        return;
      }

      resetState();

      if (prefersReducedMotion) {
        return;
      }

      const tl = gsap.timeline();

      // Photo + attached flower settle in together (< 1.2s total)
      tl.fromTo(
        frame,
        { y: -18, rotation: -6 },
        { y: 0, rotation: -2, duration: 0.65, ease: 'back.out(1.4)' },
        0
      );

      // Gold underline draws
      tl.to(
        underline,
        { drawSVG: '100%', duration: 0.65, ease: 'power2.inOut' },
        0.05
      );

      // Two tape strips press on
      tl.to(
        [tapeL, tapeR],
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.3,
          stagger: 0.1,
          ease: 'power2.out',
        },
        0.35
      );

      // Subtle 2deg sway around -90deg
      swayTweenRef.current = gsap.fromTo(
        flowers,
        { rotation: -92 },
        {
          rotation: -88,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.65,
        }
      );

      return () => {
        tl.kill();
        swayTweenRef.current?.kill();
        swayTweenRef.current = null;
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
      aria-label="Page 2 of 7: Welcome"
      className="relative h-full w-full overflow-hidden rounded-[18px]"
    >
      <SafeImage
        src={INVITE_DATA.images.pagePaper}
        alt=""
        fallbackColor="#F4E7D3"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Subtle book spine shadow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(58,26,26,0.2) 0%, rgba(58,26,26,0.04) 7%, rgba(255,255,255,0) 94%, rgba(58,26,26,0.12) 100%)',
        }}
      />

      {/* Safe content area >= 24px from all artboard edges */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 pt-16 pb-[84px] text-center">
        {/* Heading + Date + DrawSVG gold underline */}
        <div ref={headingRef} className="flex flex-col items-center">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.24em] text-maroon/75">
            {INVITE_DATA.couple.weddingDate}
          </span>
          <h2 className="mt-2 font-heading text-[30px] font-semibold leading-tight text-maroon">
            {INVITE_DATA.welcome.heading}
          </h2>
          <svg
            viewBox="0 0 180 14"
            className="mt-2 h-3.5 w-44 overflow-visible"
            aria-hidden="true"
          >
            <path
              ref={underlinePathRef}
              d="M4 8 Q 90 2, 176 8"
              fill="none"
              stroke="#C9A24B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Ivory framed wedding photo held by two tape strips */}
        <div className="relative my-auto flex items-center justify-center">
          <div
            ref={photoFrameRef}
            className="relative w-[248px] rounded-[6px] border border-gold/40 bg-ivory p-3 pb-7 shadow-[0_14px_30px_rgba(58,26,26,0.22)]"
          >
            {/* Left tape strip */}
            <div
              ref={tapeLeftRef}
              className="pointer-events-none absolute -left-3 -top-4 z-20 h-9 w-20 -rotate-[18deg] opacity-0"
            >
              <SafeImage
                src={INVITE_DATA.images.tape}
                alt=""
                fallbackColor="#C9A24B"
                className="h-full w-full object-contain drop-shadow-sm"
                fallbackClassName="opacity-70 rounded-sm"
              />
            </div>

            {/* Right tape strip */}
            <div
              ref={tapeRightRef}
              className="pointer-events-none absolute -right-3 -top-4 z-20 h-9 w-20 rotate-[16deg] opacity-0"
            >
              <SafeImage
                src={INVITE_DATA.images.tape}
                alt=""
                fallbackColor="#C9A24B"
                className="h-full w-full object-contain drop-shadow-sm"
                fallbackClassName="opacity-70 rounded-sm"
              />
            </div>

            <div className="aspect-[4/5] w-full overflow-hidden rounded-[3px] bg-maroon/15">
              <SafeImage
                src={INVITE_DATA.images.photoWedding}
                alt={`${INVITE_DATA.couple.displayNames} wedding`}
                fallbackColor="#5A1526"
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Bottom-left corner flowers hugging the frame (~110px wide, -90deg, ~25px overlap) */}
            <div
              ref={flowersRef}
              className="pointer-events-none absolute -bottom-[38px] -left-[44px] z-20 h-[110px] w-[110px]"
              style={{ transformOrigin: 'center center' }}
            >
              <SafeImage
                src={INVITE_DATA.images.flowersCorner}
                alt=""
                fallbackColor="#C9A24B"
                className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(58,26,26,0.3)]"
                fallbackClassName="rounded-br-3xl opacity-30"
              />
            </div>

            <p className="mt-3 font-heading text-xs tracking-[0.14em] text-ink/80">
              {INVITE_DATA.couple.displayNames}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
