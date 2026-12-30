import { useCallback, useEffect, useRef, useState } from 'react';
import { INVITE_DATA } from '../data/invite';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { bookAudio } from '../lib/audio';
import { gsap, Observer, useGSAP } from '../lib/gsap';
import { BookPage } from './BookPage';
import { CoverPage, type CoverPageHandle } from './CoverPage';
import { InvitationPage } from './InvitationPage';
import { MemoriesPage } from './MemoriesPage';
import { SaveTheDatePage } from './SaveTheDatePage';
import { ThenAndNowPage } from './ThenAndNowPage';
import { WelcomePage } from './WelcomePage';

const PAGE_PRELOAD_ASSETS: string[][] = [
  [INVITE_DATA.images.bookCover, INVITE_DATA.images.clasp, INVITE_DATA.images.petal],
  [
    INVITE_DATA.images.pagePaper,
    INVITE_DATA.images.photoWedding,
    INVITE_DATA.images.tape,
    INVITE_DATA.images.flowersCorner,
  ],
  [
    INVITE_DATA.images.pagePaper,
    INVITE_DATA.images.photoWedding,
    INVITE_DATA.images.photoToday,
  ],
  [
    INVITE_DATA.images.pagePaper,
    ...INVITE_DATA.memories.slice(0, 3).map((m) => m.image ?? ''),
  ],
  [
    INVITE_DATA.images.pagePaper,
    ...INVITE_DATA.memories.slice(3, 6).map((m) => m.image ?? ''),
  ],
  [
    INVITE_DATA.images.pagePaper,
    INVITE_DATA.images.petal,
  ],
  [
    INVITE_DATA.images.pagePaper,
    INVITE_DATA.images.envelopeBody,
    INVITE_DATA.images.envelopeFlap,
    INVITE_DATA.images.waxSeal,
  ],
];

const SWIPE_THRESHOLD_PX = 36;
const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [data-photo-slider], [data-no-page-swipe]';

interface MemoryBookProps {
  dateRevealed: boolean;
  onRevealDate: () => void;
  onResetDateReveal: () => void;
}

export function MemoryBook({
  dateRevealed,
  onRevealDate,
  onResetDateReveal,
}: MemoryBookProps) {
  const pages = INVITE_DATA.pages;
  const totalPages = pages.length;
  const prefersReducedMotion = usePrefersReducedMotion();

  const [currentPage, setCurrentPage] = useState(0);
  const [isTurning, setIsTurning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [coverTurnToken, setCoverTurnToken] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<CoverPageHandle>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);
  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shadowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const currentPageRef = useRef(0);
  const isTurningRef = useRef(false);
  const swipeBlockedRef = useRef(false);

  // Initialize stacked page visibility on mount
  useGSAP(
    () => {
      pageRefs.current.forEach((el, idx) => {
        if (!el) return;
        gsap.set(el, {
          autoAlpha: idx === 0 ? 1 : 0,
          rotateY: 0,
          transformOrigin: 'left center',
          transformPerspective: 1600,
          zIndex: idx === 0 ? 2 : 0,
          pointerEvents: idx === 0 ? 'auto' : 'none',
        });
      });
      shadowRefs.current.forEach((sh) => {
        if (sh) gsap.set(sh, { opacity: 0 });
      });
    },
    { scope: containerRef }
  );

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => {
      bookAudio.dispose();
    };
  }, []);

  // Preload the next page's images whenever currentPage changes
  useEffect(() => {
    const nextAssets = PAGE_PRELOAD_ASSETS[currentPage + 1];
    if (!nextAssets) return;
    nextAssets.forEach((src) => {
      if (!src) return;
      const img = new Image();
      img.src = src;
    });
  }, [currentPage]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      bookAudio.setMuted(next);
      return next;
    });
  }, []);

  const goToPage = useCallback(
    (targetIndex: number) => {
      if (isTurningRef.current) return;
      if (targetIndex < 0 || targetIndex >= totalPages) return;
      const fromIndex = currentPageRef.current;
      if (targetIndex === fromIndex) return;

      const outgoing = pageRefs.current[fromIndex];
      const incoming = pageRefs.current[targetIndex];
      if (!outgoing || !incoming) return;

      isTurningRef.current = true;
      setIsTurning(true);
      currentPageRef.current = targetIndex;
      setCurrentPage(targetIndex);

      gsap.killTweensOf([outgoing, incoming]);

      // Reduced motion: short opacity fade for any transition
      if (prefersReducedMotion) {
        if (fromIndex === 0 && targetIndex === 1) {
          gsap.set(incoming, {
            autoAlpha: 0,
            rotateY: 0,
            zIndex: 2,
            pointerEvents: 'none',
          });
          gsap.set(outgoing, { zIndex: 3, pointerEvents: 'none' });
          coverRef.current?.playOpen(() => {
            gsap.set(outgoing, { autoAlpha: 0, zIndex: 0 });
            gsap.to(incoming, {
              autoAlpha: 1,
              duration: 0.25,
              onComplete: () => {
                gsap.set(incoming, { pointerEvents: 'auto' });
                isTurningRef.current = false;
                setIsTurning(false);
              },
            });
          });
          return;
        }

        gsap.set(incoming, {
          autoAlpha: 0,
          rotateY: 0,
          zIndex: 3,
          pointerEvents: 'none',
        });
        gsap.set(outgoing, { zIndex: 2, pointerEvents: 'none' });

        gsap
          .timeline({
            onComplete: () => {
              gsap.set(outgoing, { autoAlpha: 0, zIndex: 0 });
              gsap.set(incoming, { autoAlpha: 1, zIndex: 2, pointerEvents: 'auto' });
              if (targetIndex === 0) setCoverTurnToken((t) => t + 1);
              isTurningRef.current = false;
              setIsTurning(false);
            },
          })
          .to(outgoing, { autoAlpha: 0, duration: 0.25, ease: 'power1.out' }, 0)
          .to(incoming, { autoAlpha: 1, duration: 0.25, ease: 'power1.out' }, 0.05);
        return;
      }

      // Special Cover -> Page 2 open sequence (clasp 0.4s + cover rotateY 0 -> -160 1.4s + 12 petals + music)
      if (fromIndex === 0 && targetIndex === 1) {
        gsap.set(incoming, {
          autoAlpha: 1,
          rotateY: 0,
          transformOrigin: 'left center',
          transformPerspective: 1600,
          zIndex: 2,
          pointerEvents: 'none',
        });
        gsap.set(outgoing, {
          autoAlpha: 1,
          rotateY: 0,
          zIndex: 4,
          pointerEvents: 'none',
        });

        coverRef.current?.playOpen(() => {
          gsap.set(outgoing, { autoAlpha: 0, zIndex: 0, pointerEvents: 'none' });
          gsap.set(incoming, { zIndex: 2, pointerEvents: 'auto' });
          coverRef.current?.reset();
          isTurningRef.current = false;
          setIsTurning(false);
        });
        return;
      }

      const direction = targetIndex > fromIndex ? 1 : -1;
      const outShadow = shadowRefs.current[fromIndex];
      const inShadow = shadowRefs.current[targetIndex];

      if (direction > 0) {
        // Forward 3D flip around left edge: rotateY 0 -> -180, 0.9s, power2.inOut
        gsap.set(incoming, {
          autoAlpha: 1,
          rotateY: 0,
          transformOrigin: 'left center',
          transformPerspective: 1600,
          zIndex: 2,
          pointerEvents: 'none',
        });
        gsap.set(outgoing, {
          autoAlpha: 1,
          rotateY: 0,
          transformOrigin: 'left center',
          transformPerspective: 1600,
          zIndex: 4,
          pointerEvents: 'none',
        });
        if (outShadow) gsap.set(outShadow, { opacity: 0 });

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(outgoing, {
              autoAlpha: 0,
              rotateY: 0,
              zIndex: 0,
              pointerEvents: 'none',
            });
            if (outShadow) gsap.set(outShadow, { opacity: 0 });
            gsap.set(incoming, {
              autoAlpha: 1,
              rotateY: 0,
              zIndex: 2,
              pointerEvents: 'auto',
            });
            isTurningRef.current = false;
            setIsTurning(false);
          },
        });

        tl.to(
          outgoing,
          {
            rotateY: -180,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          0
        );

        if (outShadow) {
          tl.to(
            outShadow,
            {
              opacity: 0.65,
              duration: 0.45,
              ease: 'power1.in',
            },
            0
          );
        }
      } else {
        // Reverse 3D flip around left edge: incoming flips from -180 -> 0, 0.9s, power2.inOut
        if (targetIndex === 0) {
          coverRef.current?.reset();
        }

        gsap.set(outgoing, {
          autoAlpha: 1,
          rotateY: 0,
          transformOrigin: 'left center',
          transformPerspective: 1600,
          zIndex: 2,
          pointerEvents: 'none',
        });
        gsap.set(incoming, {
          autoAlpha: 1,
          rotateY: -180,
          transformOrigin: 'left center',
          transformPerspective: 1600,
          zIndex: 4,
          pointerEvents: 'none',
        });
        if (inShadow) gsap.set(inShadow, { opacity: 0.65 });

        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(outgoing, {
              autoAlpha: 0,
              rotateY: 0,
              zIndex: 0,
              pointerEvents: 'none',
            });
            gsap.set(incoming, {
              autoAlpha: 1,
              rotateY: 0,
              zIndex: 2,
              pointerEvents: 'auto',
            });
            if (inShadow) gsap.set(inShadow, { opacity: 0 });
            if (targetIndex === 0) {
              setCoverTurnToken((t) => t + 1);
            }
            isTurningRef.current = false;
            setIsTurning(false);
          },
        });

        tl.to(
          incoming,
          {
            rotateY: 0,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          0
        );

        if (inShadow) {
          tl.to(
            inShadow,
            {
              opacity: 0,
              duration: 0.5,
              ease: 'power1.out',
            },
            0.35
          );
        }
      }
    },
    [prefersReducedMotion, totalPages]
  );

  const goNext = useCallback(() => {
    if (currentPageRef.current >= totalPages - 1) return;
    goToPage(currentPageRef.current + 1);
  }, [goToPage, totalPages]);

  const goPrev = useCallback(() => {
    goToPage(currentPageRef.current - 1);
  }, [goToPage]);

  // GSAP Observer for touch/pointer swipes
  useGSAP(
    () => {
      const target = containerRef.current;
      if (!target) return;

      const observer = Observer.create({
        target,
        type: 'touch,pointer',
        dragMinimum: 8,
        tolerance: 10,
        preventDefault: false,
        ignore: INTERACTIVE_SELECTOR,
        onPress: (self) => {
          const eventTarget = self.event?.target as HTMLElement | null;
          swipeBlockedRef.current = Boolean(
            eventTarget?.closest(INTERACTIVE_SELECTOR)
          );
        },
        onRelease: (self) => {
          if (swipeBlockedRef.current || isTurningRef.current) {
            swipeBlockedRef.current = false;
            return;
          }

          const currX = self.x ?? 0;
          const currY = self.y ?? 0;
          const dx = currX - (self.startX ?? currX);
          const dy = currY - (self.startY ?? currY);
          const absX = Math.abs(dx);
          const absY = Math.abs(dy);

          if (Math.max(absX, absY) < SWIPE_THRESHOLD_PX) {
            return;
          }

          // Swipe left or up -> forward; swipe right or down -> back
          if (absX >= absY) {
            if (dx < 0) goNext();
            else goPrev();
          } else {
            if (dy < 0) goNext();
            else goPrev();
          }
        },
      });

      return () => {
        observer.kill();
      };
    },
    { scope: containerRef, dependencies: [goNext, goPrev] }
  );

  // Keyboard arrow navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTurningRef.current) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  // Gentle pulse on Next button on Page 6 after Save the Date is revealed
  useGSAP(
    () => {
      const btn = nextBtnRef.current;
      if (!btn) return;
      gsap.killTweensOf(btn);
      gsap.set(btn, { scale: 1 });

      if (currentPage === 5 && dateRevealed && !prefersReducedMotion) {
        gsap.to(btn, {
          scale: 1.07,
          duration: 0.95,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    },
    {
      scope: containerRef,
      dependencies: [currentPage, dateRevealed, prefersReducedMotion],
    }
  );

  const isCover = currentPage === 0;
  const isLastPage = currentPage === totalPages - 1;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Top-right Mute Button — >= 24px inside artboard edges */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={isMuted ? 'Unmute music' : 'Mute music'}
        aria-pressed={isMuted}
        className={`absolute right-6 top-6 z-30 flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
          isCover
            ? 'border-gold/55 bg-maroon/75 text-gold hover:bg-maroon'
            : 'border-maroon/25 bg-ivory/85 text-maroon hover:bg-ivory'
        }`}
      >
        {isMuted ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>

      {/* 7 Stacked Book Pages */}
      {pages.map((page, index) => (
        <div
          key={page.id}
          ref={(el) => {
            pageRefs.current[index] = el;
          }}
          className="absolute inset-0 will-change-transform"
          style={{
            backfaceVisibility: 'hidden',
            transformStyle: 'preserve-3d',
          }}
        >
          {index === 0 ? (
            <CoverPage
              ref={coverRef}
              isActive={currentPage === 0}
              turnToken={coverTurnToken}
              prefersReducedMotion={prefersReducedMotion}
              onOpenBook={() => goToPage(1)}
            />
          ) : index === 1 ? (
            <WelcomePage
              isActive={currentPage === 1}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
            />
          ) : index === 2 ? (
            <ThenAndNowPage
              isActive={currentPage === 2}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
            />
          ) : index === 3 ? (
            <MemoriesPage
              pageIndex={index}
              totalPages={totalPages}
              memories={INVITE_DATA.memories.slice(0, 3)}
              mirrored={false}
              isActive={currentPage === 3}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
            />
          ) : index === 4 ? (
            <MemoriesPage
              pageIndex={index}
              totalPages={totalPages}
              memories={INVITE_DATA.memories.slice(3, 6)}
              mirrored={true}
              isActive={currentPage === 4}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
            />
          ) : index === 5 ? (
            <SaveTheDatePage
              isActive={currentPage === 5}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
              dateRevealed={dateRevealed}
              onRevealDate={onRevealDate}
            />
          ) : index === 6 ? (
            <InvitationPage
              isActive={currentPage === 6}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
              onReadAgain={() => {
                onResetDateReveal();
                goToPage(0);
              }}
            />
          ) : (
            <BookPage
              pageIndex={index}
              totalPages={totalPages}
              label={page.label}
              isActive={currentPage === index}
              isTurning={isTurning}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}

          {/* Darkening shadow gradient overlay during 3D page turn */}
          <div
            ref={(el) => {
              shadowRefs.current[index] = el;
            }}
            className="pointer-events-none absolute inset-0 rounded-[18px] opacity-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(20,5,10,0.65) 0%, rgba(20,5,10,0.28) 55%, rgba(20,5,10,0.08) 100%)',
            }}
          />
        </div>
      ))}

      {/* Bottom Navigation Bar — hidden on cover so "Open our book" is the only action */}
      {!isCover && (
        <nav
          aria-label="Page navigation"
          className="pointer-events-none absolute inset-x-6 bottom-6 z-20 flex items-center justify-between gap-2"
        >
          <button
            type="button"
            onClick={goPrev}
            disabled={currentPage === 0 || isTurning}
            className="pointer-events-auto rounded-full border border-maroon/25 bg-ivory/90 px-3.5 py-1.5 text-xs font-semibold text-maroon transition-opacity disabled:opacity-35"
          >
            Back
          </button>

          {/* Small page dots */}
          <div
            className="pointer-events-auto flex items-center gap-1.5"
            role="tablist"
            aria-label="Pages"
          >
            {pages.map((page, index) => {
              const active = index === currentPage;
              return (
                <button
                  key={page.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to page ${index + 1}: ${page.label}`}
                  onClick={() => goToPage(index)}
                  disabled={isTurning}
                  className={`h-2 rounded-full transition-all ${
                    active
                      ? 'w-5 bg-gold'
                      : 'w-2 bg-maroon/25 hover:bg-maroon/50'
                  }`}
                />
              );
            })}
          </div>

          <button
            ref={nextBtnRef}
            type="button"
            onClick={goNext}
            disabled={isLastPage || isTurning}
            aria-hidden={isLastPage}
            tabIndex={isLastPage ? -1 : 0}
            className={`rounded-full border border-maroon/25 bg-maroon px-3.5 py-1.5 text-xs font-semibold text-ivory transition-opacity ${
              isLastPage
                ? 'invisible pointer-events-none'
                : 'pointer-events-auto disabled:opacity-35'
            }`}
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
