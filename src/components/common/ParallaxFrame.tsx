"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ParallaxFrameProps {
  children: ReactNode;
  maxShiftPx?: number;
  className?: string;
}

/**
 * Subtle GPU-composited vertical parallax container for editorial photography.
 * Disabled automatically when prefers-reduced-motion is enabled.
 */
export default function ParallaxFrame({
  children,
  maxShiftPx = 10,
  className = "",
}: ParallaxFrameProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const wrapper = wrapperRef.current;
      const inner = innerRef.current;
      if (!wrapper || !inner) return;
      const rect = wrapper.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      const centerRatio =
        (rect.top + rect.height * 0.5 - viewportH * 0.5) / (viewportH * 0.65);
      const clamped = Math.max(-1, Math.min(1, centerRatio));
      const shift = (-clamped * maxShiftPx).toFixed(2);
      inner.style.transform = `translate3d(0, ${shift}px, 0) scale(1.04)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [maxShiftPx]);

  return (
    <div ref={wrapperRef} className={`overflow-hidden ${className}`}>
      <div
        ref={innerRef}
        className="w-full h-full will-change-transform motion-reduce:transform-none"
      >
        {children}
      </div>
    </div>
  );
}
