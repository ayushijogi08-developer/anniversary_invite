import { useEffect, useRef, useState, type ReactNode } from 'react';
import { INVITE_DATA } from '../data/invite';
import { SafeImage } from './SafeImage';

export const ARTBOARD_WIDTH = 390;
export const ARTBOARD_HEIGHT = 700;

interface ArtboardStageProps {
  children: ReactNode;
}

/**
 * Centers a fixed 390x700 artboard inside the 100dvh viewport (respecting safe-area insets)
 * and scales it by min(availableWidth / 390, availableHeight / 700) on resize & orientation change.
 */
export function ArtboardStage({ children }: ArtboardStageProps) {
  const safeAreaRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  useEffect(() => {
    const updateScale = () => {
      const container = safeAreaRef.current;
      if (!container) return;

      const availableWidth = container.clientWidth;
      const availableHeight = container.clientHeight;
      if (availableWidth <= 0 || availableHeight <= 0) return;

      const nextScale = Math.min(
        availableWidth / ARTBOARD_WIDTH,
        availableHeight / ARTBOARD_HEIGHT
      );
      setScale(nextScale);
    };

    updateScale();

    let rafId = 0;
    const handleResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScale);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && safeAreaRef.current
        ? new ResizeObserver(handleResize)
        : null;
    if (resizeObserver && safeAreaRef.current) {
      resizeObserver.observe(safeAreaRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <main
      className="relative w-full h-[100dvh] overflow-hidden bg-maroon select-none"
      style={{
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
      }}
    >
      {/* Table background filling the space around the artboard */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <SafeImage
          src={INVITE_DATA.images.tableBg}
          alt=""
          fallbackColor="#5A1526"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, rgba(58, 26, 26, 0.12) 0%, rgba(30, 8, 14, 0.45) 100%)',
          }}
        />
      </div>

      {/* Safe-area inner stage used to measure availableWidth & availableHeight */}
      <div
        ref={safeAreaRef}
        className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden"
      >
        {/* Fixed 390x700 artboard scaled uniformly */}
        <div
          data-artboard
          style={{
            width: `${ARTBOARD_WIDTH}px`,
            height: `${ARTBOARD_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            flexShrink: 0,
          }}
          className="relative rounded-[18px] shadow-[0_24px_60px_rgba(20,5,10,0.55)]"
        >
          {children}
        </div>
      </div>
    </main>
  );
}
