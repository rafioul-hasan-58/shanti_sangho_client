"use client";

import { useEffect, useRef, useState } from "react";

interface CountUpNumberProps {
  target: number;
  suffix?: string;
  durationMs?: number;
  useBengaliNumerals?: boolean;
  className?: string;
}

const BN_DIGITS: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

/**
 * Scroll-triggered count-up statistic that respects prefers-reduced-motion.
 */
export default function CountUpNumber({
  target,
  suffix = "",
  durationMs = 1100,
  useBengaliNumerals = false,
  className = "",
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setValue(target);
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            observer.disconnect();
            const start = performance.now();
            const step = (now: number) => {
              const progress = Math.min(1, (now - start) / durationMs);
              // Cubic ease-out
              const eased = 1 - Math.pow(1 - progress, 3);
              setValue(Math.round(eased * target));
              if (progress < 1) {
                rafId = requestAnimationFrame(step);
              } else {
                setValue(target);
              }
            };
            setValue(0);
            rafId = requestAnimationFrame(step);
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, durationMs]);

  const rawText = `${value}${suffix}`;
  const displayText = useBengaliNumerals
    ? rawText.replace(/[0-9]/g, (d) => BN_DIGITS[d] ?? d)
    : rawText;

  return (
    <span ref={ref} className={className}>
      {displayText}
    </span>
  );
}
