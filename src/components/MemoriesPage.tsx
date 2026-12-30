import { useRef, useState } from 'react';
import { INVITE_DATA, type MemoryItem } from '../data/invite';
import { gsap, useGSAP } from '../lib/gsap';
import { SafeImage } from './SafeImage';

interface MemoriesPageProps {
  pageIndex: number;
  totalPages: number;
  memories: MemoryItem[];
  mirrored?: boolean;
  isActive: boolean;
  isTurning: boolean;
  prefersReducedMotion: boolean;
}

const NORMAL_PATH =
  'M 54 18 C 35 65, 86 92, 92 108 C 102 140, 245 168, 250 228 C 254 282, 96 305, 92 358 C 88 396, 134 422, 171 436';
const MIRRORED_PATH =
  'M 288 18 C 307 65, 256 92, 250 108 C 240 140, 97 168, 92 228 C 88 282, 246 305, 250 358 C 254 396, 208 422, 171 436';

export function MemoriesPage({
  pageIndex,
  totalPages,
  memories,
  mirrored = false,
  isActive,
  isTurning,
  prefersReducedMotion,
}: MemoriesPageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const threadRef = useRef<SVGPathElement>(null);
  const heartRef = useRef<SVGPathElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);

  useGSAP(
    () => {
      const thread = threadRef.current;
      const heart = heartRef.current;
      const cards = cardRefs.current.filter(
        (c): c is HTMLButtonElement => c !== null
      );

      if (!thread || cards.length === 0) return;

      const resetState = () => {
        gsap.killTweensOf([thread, heart, ...cards]);
        setSelectedMemory(null);

        // Keep polaroid photos, years & captions visible underneath during page flips
        cards.forEach((card, idx) => {
          const side = mirrored
            ? idx % 2 === 0
              ? 1
              : -1
            : idx % 2 === 0
              ? -1
              : 1;
          gsap.set(card, {
            autoAlpha: 1,
            rotation: side * 3,
            scale: 1,
            transformOrigin: 'top center',
          });
        });

        if (prefersReducedMotion) {
          gsap.set(thread, { drawSVG: '100%' });
          if (heart) gsap.set(heart, { autoAlpha: 1, scale: 1 });
        } else {
          gsap.set(thread, { drawSVG: '0%' });
          if (heart) {
            gsap.set(heart, {
              autoAlpha: 0,
              scale: 0.4,
              transformOrigin: 'center center',
            });
          }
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

      // Gold thread draws down the page in 1.0s (< 1.2s)
      tl.to(
        thread,
        {
          drawSVG: '100%',
          duration: 1.0,
          ease: 'power1.inOut',
        },
        0
      );

      // Subtle pin-swing settle on each polaroid as the thread reaches it
      const triggerTimes = [0.2, 0.5, 0.8];
      cards.forEach((card, idx) => {
        const side = mirrored
          ? idx % 2 === 0
            ? 1
            : -1
          : idx % 2 === 0
            ? -1
            : 1;
        tl.fromTo(
          card,
          { rotation: side * 7 },
          {
            rotation: side * 3,
            duration: 0.35,
            ease: 'back.out(1.7)',
          },
          triggerTimes[idx] ?? 0.25 + idx * 0.25
        );
      });

      // Small heart at the end of the mirrored layout (Page 5)
      if (heart) {
        tl.to(
          heart,
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.3,
            ease: 'back.out(1.8)',
          },
          0.85
        );
      }

      return () => {
        tl.kill();
      };
    },
    {
      scope: rootRef,
      dependencies: [isActive, isTurning, mirrored, prefersReducedMotion],
    }
  );

  return (
    <section
      ref={rootRef}
      aria-label={`Page ${pageIndex + 1} of ${totalPages}: Memories`}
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
      <div className="relative z-10 flex h-full w-full flex-col px-6 pt-14 pb-[78px]">
        <div className="text-center">
          <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.22em] text-maroon/75">
            Memories {mirrored ? 'II' : 'I'}
          </span>
          <h2 className="mt-0.5 font-heading text-xl font-semibold text-maroon">
            Moments Along the Way
          </h2>
        </div>

        {/* Thread + 3 Polaroids evenly spaced from below heading to above navigation */}
        <div className="relative mt-2 flex flex-1 w-full flex-col justify-evenly">
          <svg
            viewBox="0 0 342 460"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <path
              ref={threadRef}
              d={mirrored ? MIRRORED_PATH : NORMAL_PATH}
              fill="none"
              stroke="#C9A24B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {mirrored && (
              <path
                ref={heartRef}
                d="M171 452 C171 452 156 441 156 432 C156 426.5 160.5 423 165 423 C168 423 170 425 171 427 C172 425 174 423 177 423 C181.5 423 186 426.5 186 432 C186 441 171 452 171 452 Z"
                fill="#C9A24B"
                stroke="#5A1526"
                strokeWidth="1.2"
              />
            )}
          </svg>

          {memories.map((memory, idx) => {
            const alignRight = mirrored ? idx % 2 === 0 : idx % 2 === 1;
            return (
              <button
                key={memory.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => setSelectedMemory(memory)}
                className={`relative z-10 w-[270px] rounded-[6px] border border-gold/45 bg-ivory p-2.5 text-left shadow-[0_10px_22px_rgba(58,26,26,0.2)] transition-shadow hover:shadow-[0_14px_26px_rgba(58,26,26,0.28)] ${alignRight ? 'self-end' : 'self-start'
                  }`}
              >
                {/* Gold pin dot */}
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border border-maroon/40 bg-gold shadow-sm"
                />

                <div className="flex items-center gap-3">
                  <div className="h-[125px] w-[100px] shrink-0 overflow-hidden rounded-[3px] bg-maroon/15">
                    <SafeImage
                      src={memory.image}
                      alt={`Memory from ${memory.year}`}
                      fallbackColor="#5A1526"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block font-heading text-sm font-semibold text-maroon">
                      {memory.year}
                    </span>
                    <p className="mt-1 text-[13px] leading-[1.35] text-ink">
                      {memory.caption}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tap-to-enlarge centered overlay, strictly inside >= 24px margin */}
      {selectedMemory && (
        <div
          className="absolute inset-0 z-30 flex items-center justify-center bg-maroon/65 p-6 backdrop-blur-[2px]"
          onClick={() => setSelectedMemory(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedMemory(null)}
            aria-label={`Close enlarged memory from ${selectedMemory.year}`}
            className="w-full max-w-[310px] rounded-xl border border-gold/60 bg-ivory p-4 text-center shadow-[0_24px_48px_rgba(20,5,10,0.45)]"
          >
            <div className="aspect-[4/5] max-h-[340px] w-full overflow-hidden rounded-md bg-maroon/15">
              <SafeImage
                src={selectedMemory.image}
                alt={`Memory from ${selectedMemory.year}`}
                fallbackColor="#5A1526"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <span className="mt-3 block font-heading text-lg font-semibold text-maroon">
              {selectedMemory.year}
            </span>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {selectedMemory.caption}
            </p>
            <span className="mt-3 inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-maroon/65">
              Tap to close
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
