import { useRef, useState } from 'react';
import { INVITE_DATA } from '../data/invite';
import { gsap, useGSAP } from '../lib/gsap';
import { SafeImage } from './SafeImage';

interface InvitationPageProps {
  isActive: boolean;
  isTurning: boolean;
  prefersReducedMotion: boolean;
  onReadAgain: () => void;
}

export function InvitationPage({
  isActive,
  isTurning,
  prefersReducedMotion,
  onReadAgain,
}: InvitationPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const envelopeGroupRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Array<HTMLElement | null>>([]);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);

  // Reset when page is left or enters
  useGSAP(
    () => {
      const envelope = envelopeGroupRef.current;
      const flap = flapRef.current;
      const seal = sealRef.current;
      const letter = letterRef.current;
      const actions = actionsRef.current;
      const lines = lineRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );

      if (!envelope || !flap || !seal || !letter) return;

      const resetState = () => {
        gsap.killTweensOf([envelope, flap, seal, letter, actions, ...lines]);
        setOpened(false);

        gsap.set(envelope, { autoAlpha: 1, y: 0, scale: 1 });
        gsap.set(flap, {
          rotateX: 0,
          transformOrigin: 'top center',
          transformPerspective: 1200,
          autoAlpha: 1,
        });
        gsap.set(seal, { scale: 1, rotation: 0, autoAlpha: 1 });
        gsap.set(letter, {
          autoAlpha: 0,
          y: 120,
          scale: 0.62,
          transformOrigin: 'center center',
        });
        gsap.set(lines, { autoAlpha: 0, y: 10 });
        if (actions) gsap.set(actions, { autoAlpha: 0, y: 10 });
      };

      if (!isActive || isTurning) {
        resetState();
        return;
      }

      resetState();

      if (!prefersReducedMotion) {
        gsap.fromTo(
          seal,
          { scale: 0.92 },
          { scale: 1, duration: 0.35, ease: 'back.out(1.7)' }
        );
      }
    },
    {
      scope: rootRef,
      dependencies: [isActive, isTurning, prefersReducedMotion],
    }
  );

  // Play open sequence when seal is tapped
  useGSAP(
    () => {
      if (!opened) return;

      const envelope = envelopeGroupRef.current;
      const flap = flapRef.current;
      const seal = sealRef.current;
      const letter = letterRef.current;
      const actions = actionsRef.current;
      const lines = lineRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );

      if (!envelope || !flap || !seal || !letter) return;

      if (prefersReducedMotion) {
        gsap.set(envelope, { autoAlpha: 0 });
        gsap.set(letter, { autoAlpha: 1, y: 0, scale: 1 });
        gsap.set(lines, { autoAlpha: 1, y: 0 });
        if (actions) gsap.set(actions, { autoAlpha: 1, y: 0 });
        gsap.fromTo(
          letter,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }
        );
        return;
      }

      const tl = gsap.timeline();

      // 1. Seal cracks away (scale & fade)
      tl.to(
        seal,
        {
          scale: 1.35,
          rotation: -14,
          autoAlpha: 0,
          duration: 0.3,
          ease: 'back.in(1.7)',
        },
        0
      );

      // 2. Flap rotates open from its top edge before the letter slides out
      tl.to(
        flap,
        {
          rotateX: 175,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        0.22
      );

      // 3. Letter slides up and grows to fill the artboard (after flap opens)
      tl.to(
        letter,
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          ease: 'power3.out',
        },
        0.8
      );

      // Envelope fades gently into background
      tl.to(
        envelope,
        {
          autoAlpha: 0,
          y: 40,
          duration: 0.45,
          ease: 'power2.in',
        },
        0.95
      );

      // 4. Lines appear one by one
      tl.to(
        lines,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.38,
          stagger: 0.14,
          ease: 'power2.out',
        },
        1.2
      );

      // 5. Buttons fade in after the text
      if (actions) {
        tl.to(
          actions,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
          },
          1.2 + lines.length * 0.14 + 0.15
        );
      }

      return () => {
        tl.kill();
      };
    },
    {
      scope: rootRef,
      dependencies: [opened, prefersReducedMotion],
    }
  );

  const handleReadAgainClick = () => {
    setOpened(false);
    onReadAgain();
  };

  return (
    <section
      ref={rootRef}
      aria-label="Page 7 of 7: Invitation"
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
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 pt-14 pb-[84px]">
        {/* Envelope & Wax Seal */}
        <div
          ref={envelopeGroupRef}
          className="relative flex w-full max-w-[300px] flex-col items-center"
        >
          <p className="mb-4 font-heading text-xs font-semibold uppercase tracking-[0.22em] text-maroon/75">
            Tap the seal to open
          </p>

          <div
            className="relative aspect-[4/3] w-full"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Envelope Body */}
            <div className="absolute inset-0">
              <SafeImage
                src={INVITE_DATA.images.envelopeBody}
                alt="Invitation envelope"
                fallbackColor="transparent"
                className="h-full w-full object-contain"
              />
            </div>

            {/* Envelope Flap (rotates open from top edge on rotateX) */}
            <div
              ref={flapRef}
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[58%]"
              style={{
                backfaceVisibility: 'hidden',
                transformOrigin: 'top center',
              }}
            >
              <SafeImage
                src={INVITE_DATA.images.envelopeFlap}
                alt=""
                fallbackColor="transparent"
                className="h-full w-full object-contain object-top"
              />
            </div>

            {/* Wax Seal Button centred horizontally on the tip of the flap */}
            <div className="absolute left-1/2 top-[48%] z-20 -translate-x-1/2 -translate-y-1/2">
              <button
                ref={sealRef}
                type="button"
                onClick={() => setOpened(true)}
                aria-label="Break wax seal to read invitation letter"
                className="h-20 w-20 rounded-full transition-transform hover:scale-105 active:scale-95"
              >
                <SafeImage
                  src={INVITE_DATA.images.waxSeal}
                  alt="Wax seal"
                  fallbackColor="#5A1526"
                  className="h-full w-full object-contain drop-shadow-[0_6px_12px_rgba(20,5,10,0.45)]"
                  fallbackClassName="rounded-full border-2 border-gold"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Ivory HTML Letter that slides up & grows to fill the artboard */}
        <div
          ref={letterRef}
          aria-hidden={!opened}
          className="pointer-events-auto absolute inset-x-6 top-8 bottom-[78px] z-20 flex flex-col justify-between rounded-xl border border-gold/55 bg-ivory px-5 py-4 text-left shadow-[0_22px_48px_rgba(58,26,26,0.28)] opacity-0"
        >
          {/* Decorative inner gold border */}
          <div className="pointer-events-none absolute inset-2 rounded-lg border border-gold/30" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-2">
            {/* Round photo-today.webp (90px, gold border) at the top */}
            <div
              ref={(el) => {
                lineRefs.current[0] = el;
              }}
              className="mx-auto h-[90px] w-[90px] shrink-0 overflow-hidden rounded-full border-2 border-gold bg-maroon/15 shadow-md opacity-0"
            >
              <SafeImage
                src={INVITE_DATA.images.photoToday}
                alt={INVITE_DATA.couple.displayNames}
                fallbackColor="#5A1526"
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* 1. Greeting */}
            <p
              ref={(el) => {
                lineRefs.current[1] = el;
              }}
              className="font-heading text-[17px] font-semibold text-maroon opacity-0"
            >
              {INVITE_DATA.letter.salutation}
            </p>

            {/* 2. Short 2-line invite message (16px body text) */}
            <p
              ref={(el) => {
                lineRefs.current[2] = el;
              }}
              className="text-[16px] leading-[1.42] text-ink/90 opacity-0"
            >
              {INVITE_DATA.letter.intro}
            </p>

            {/* 3. Single details block (date, time & venue shown only once) */}
            <div
              ref={(el) => {
                lineRefs.current[3] = el;
              }}
              className="rounded-lg border border-gold/45 bg-maroon/[0.04] px-3 py-2 text-center opacity-0"
            >
              <p className="font-heading text-[15px] font-semibold text-maroon">
                {INVITE_DATA.letter.detailsDateTime}
              </p>
              <p className="mt-0.5 text-[14px] font-medium text-ink">
                {INVITE_DATA.letter.detailsVenue}
              </p>
            </div>

            {/* 4. Blessing line (16px body text) */}
            <p
              ref={(el) => {
                lineRefs.current[4] = el;
              }}
              className="text-[16px] leading-[1.42] text-ink/90 opacity-0"
            >
              {INVITE_DATA.letter.blessing}
            </p>

            {/* 5. Family signature + closing line */}
            <div
              ref={(el) => {
                lineRefs.current[5] = el;
              }}
              className="border-t border-gold/30 pt-2 opacity-0"
            >
              <p className="text-xs italic text-ink/75">
                {INVITE_DATA.letter.signOff}
              </p>
              <p className="mt-0.5 font-heading text-sm font-semibold text-maroon">
                {INVITE_DATA.letter.hosts}
              </p>
              <p className="mt-1 text-xs font-medium text-maroon/85">
                {INVITE_DATA.letter.closingNote}
              </p>
            </div>

            {/* 6. Action buttons fading in after the text */}
            <div ref={actionsRef} className="pt-0.5 opacity-0">
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={INVITE_DATA.celebration.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center rounded-full border border-maroon/25 bg-ivory px-3 py-2 text-xs font-semibold text-maroon shadow-sm transition-colors hover:bg-gold/15"
                >
                  View map
                </a>
                <a
                  href={INVITE_DATA.celebration.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center rounded-full border border-gold/70 bg-maroon px-3 py-2 text-xs font-semibold text-ivory shadow-sm transition-colors hover:bg-maroon/90"
                >
                  RSVP on WhatsApp
                </a>
              </div>
              <div className="mt-1.5 text-center">
                <button
                  type="button"
                  onClick={handleReadAgainClick}
                  className="text-xs font-semibold text-maroon/80 underline decoration-gold/70 underline-offset-2 transition-colors hover:text-maroon"
                >
                  Read again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
