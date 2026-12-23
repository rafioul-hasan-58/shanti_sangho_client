"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import type { Dictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";
import SkatingMascot from "@/components/common/skater/SkatingMascot";
import styles from "./HeroCarousel.module.css";

const images = ["/images/hero/slide1.jpg", "/images/hero/slide2.jpg", "/images/hero/slide3.jpg"];
const duration = 7000;

type Props = { dict: Dictionary["hero"]; brand: string; locale: Locale };

export default function HeroCarousel({ dict, brand, locale }: Props) {
  const { slides } = dict;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [pending, setPending] = useState(false);
  const firstImage = useRef<HTMLImageElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const finishLoading = () => setPending(false);
  const go = (next: number) => setIndex((next + slides.length) % slides.length);
  const count = (n: number) => n.toLocaleString(locale, { minimumIntegerDigits: 2 });

  useEffect(() => {
    if (firstImage.current && !firstImage.current.complete) setPending(true);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reduced || hover) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), duration);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduced, hover, slides.length]);

  return (
    <section
      className={styles.hero}
      aria-label={brand}
      onPointerEnter={(event) => setHover(event.pointerType === "mouse")}
      onPointerLeave={() => setHover(false)}
      onTouchStart={({ touches }) => {
        touch.current = { x: touches[0].clientX, y: touches[0].clientY };
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!touch.current) return;
        const dx = touch.current.x - changedTouches[0].clientX;
        const dy = touch.current.y - changedTouches[0].clientY;
        if (Math.abs(dx) > Math.max(45, Math.abs(dy))) go(index + Math.sign(dx));
        touch.current = null;
      }}
    >
      {slides.map((slide, i) => (
        <div key={images[i]} className={styles.slide} data-slide={i} aria-hidden={index !== i}>
          <div className={styles.photo}>
            <Image
              fill
              sizes="100vw"
              src={images[i]}
              alt={slide.alt}
              ref={i === 0 ? firstImage : undefined}
              priority={i === 0}
              onLoad={i === 0 ? finishLoading : undefined}
              onError={i === 0 ? finishLoading : undefined}
            />
          </div>
          <div className={styles.copy}>
            <div className={styles.brand}>{brand}</div>
            <h1>{slide.title} <span>{slide.accent}</span></h1>
            <p>{slide.text}</p>
          </div>
        </div>
      ))}

      {pending && index === 0 && (
        <div className="absolute inset-x-0 bottom-16 mx-auto w-56 sm:w-72">
          <SkatingMascot />
        </div>
      )}

      <div className={`club-width ${styles.controls}`}>
        <div className={styles.steps}>
          <span>{count(index + 1)}</span>
          {slides.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`${dict.goTo} ${i + 1}`}
              aria-current={index === i}
              onClick={() => go(i)}
            />
          ))}
          <span>{count(slides.length)}</span>
          {!reduced && (
            <button
              type="button"
              className={styles.pause}
              aria-label={paused ? dict.play : dict.pause}
              onClick={() => {
                setPaused(!paused);
                if (paused) setHover(false);
              }}
            >
              {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            </button>
          )}
        </div>
        <div className={styles.arrows}>
          <button type="button" onClick={() => go(index - 1)} aria-label={dict.prev}><ArrowLeft /></button>
          <button type="button" onClick={() => go(index + 1)} aria-label={dict.next}><ArrowRight /></button>
        </div>
      </div>
    </section>
  );
}
