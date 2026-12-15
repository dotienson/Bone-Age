import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ProcessedCalligraphyAssets } from '../utils/calligraphyAssets';

interface CalligraphySplashProps {
  assets: ProcessedCalligraphyAssets | null;
  onComplete: () => void;
}

const WORD_LABELS = ['Đỗ', 'Tiến', 'Sơn'] as const;

export const CalligraphySplash: React.FC<CalligraphySplashProps> = ({
  assets,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isExiting, setIsExiting] = useState(false);
  const [isFastExit, setIsFastExit] = useState(false);
  const dismissedRef = useRef(false);

  const triggerExit = (fast: boolean) => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setIsFastExit(fast);
    setIsExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, fast ? 200 : 450);
  };

  // Auto-advance once the crisp calligraphy + seal reveal finishes
  useEffect(() => {
    if (!assets) {
      // Safety fallback if asset loading takes unexpectedly long
      const fallbackTimer = window.setTimeout(() => triggerExit(false), 2600);
      return () => window.clearTimeout(fallbackTimer);
    }

    const totalHoldMs = prefersReducedMotion ? 1400 : 2650;
    const autoTimer = window.setTimeout(() => {
      triggerExit(false);
    }, totalHoldMs);

    return () => window.clearTimeout(autoTimer);
  }, [assets, prefersReducedMotion]);

  // Allow keyboard dismissal (Escape / Space / Enter) in addition to tap/click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        triggerExit(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const wordTimings = [
    { delay: 0.12, duration: 0.62 },
    { delay: 0.62, duration: 0.62 },
    { delay: 1.12, duration: 0.62 },
  ];

  // Seal appears simultaneously with "Sơn"
  const sealTiming = { delay: 1.12, duration: 0.58 };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Chữ kí thư pháp Đỗ Tiến Sơn và ấn triện — chạm để vào ứng dụng"
      onClick={() => triggerExit(true)}
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{
        duration: isFastExit ? 0.2 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="fixed inset-0 z-[200] flex items-center justify-center cursor-pointer select-none overflow-hidden bg-white"
    >
      {assets && (
        <>
          {/* Desktop: Horizontal calligraphy (Đỗ Tiến Sơn + small vermilion seal) */}
          <div className="hidden md:flex items-end justify-center px-10 max-w-[92vw]">
            <div className="flex items-end gap-5 lg:gap-7">
              {assets.horizontalWords.map((wordUrl, idx) => (
                <motion.img
                  key={`h-${WORD_LABELS[idx]}`}
                  src={wordUrl}
                  alt={WORD_LABELS[idx]}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: 8,
                          scale: 0.97,
                          clipPath: 'inset(0% 100% 0% 0%)',
                        }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                        }
                  }
                  transition={{
                    delay: prefersReducedMotion ? 0 : wordTimings[idx].delay,
                    duration: prefersReducedMotion ? 0.4 : wordTimings[idx].duration,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-[88px] lg:h-[108px] xl:h-[120px] w-auto object-contain pointer-events-none"
                />
              ))}
            </div>

            {/* Small traditional red seal (ấn triện) beside lower-right of "Sơn" */}
            <motion.img
              src={assets.sealUrl}
              alt="Ấn triện"
              draggable={false}
              referrerPolicy="no-referrer"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 1.22, rotate: -2 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 0.94 }
                  : { opacity: 0.94, scale: 1, rotate: 0 }
              }
              transition={{
                delay: prefersReducedMotion ? 0.15 : sealTiming.delay,
                duration: prefersReducedMotion ? 0.35 : sealTiming.duration,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="w-9 h-9 lg:w-11 lg:h-11 xl:w-12 xl:h-12 ml-3.5 lg:ml-5 mb-2 lg:mb-2.5 object-contain shrink-0 pointer-events-none"
            />
          </div>

          {/* Mobile: Vertical calligraphy scroll (thư pháp dọc: Đỗ ↓ Tiến ↓ Sơn + small seal) */}
          <div className="flex md:hidden flex-col items-center justify-center px-6 py-8 max-h-[88vh]">
            <div className="flex flex-col items-center gap-6">
              {assets.verticalWords.map((wordUrl, idx) => (
                <motion.img
                  key={`v-${WORD_LABELS[idx]}`}
                  src={wordUrl}
                  alt={WORD_LABELS[idx]}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: -6,
                          scale: 0.96,
                          clipPath: 'inset(0% 0% 100% 0%)',
                        }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          clipPath: 'inset(0% 0% 0% 0%)',
                        }
                  }
                  transition={{
                    delay: prefersReducedMotion ? 0 : wordTimings[idx].delay,
                    duration: prefersReducedMotion ? 0.4 : wordTimings[idx].duration,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-[62px] sm:h-[74px] max-w-[68vw] w-auto object-contain pointer-events-none"
                />
              ))}
            </div>

            {/* Small red seal placed below-right like a traditional vertical calligraphy hanging scroll */}
            <div className="w-full flex justify-end mt-4 pr-1">
              <motion.img
                src={assets.sealUrl}
                alt="Ấn triện"
                draggable={false}
                referrerPolicy="no-referrer"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.24, rotate: -2 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 0.94 }
                    : { opacity: 0.94, scale: 1, rotate: 0 }
                }
                transition={{
                  delay: prefersReducedMotion ? 0.15 : sealTiming.delay,
                  duration: prefersReducedMotion ? 0.35 : sealTiming.duration,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 pointer-events-none"
              />
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};
