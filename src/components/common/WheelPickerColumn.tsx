"use client";

import { useEffect, useRef } from "react";

export interface WheelOption {
  value: number;
  label: string;
}

interface WheelPickerColumnProps {
  options: WheelOption[];
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}

const ITEM_HEIGHT = 40;

/**
 * Single snap-scrolling wheel column for the birthday picker.
 */
export default function WheelPickerColumn({
  options,
  value,
  onChange,
  ariaLabel,
}: WheelPickerColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const skipSyncRef = useRef(false);
  const hasInitializedRef = useRef(false);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );

  // Sync scroll position on mount or external value/options changes
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    if (skipSyncRef.current) {
      skipSyncRef.current = false;
      return;
    }

    const targetTop = selectedIndex * ITEM_HEIGHT;
    if (!hasInitializedRef.current) {
      el.scrollTop = targetTop;
      hasInitializedRef.current = true;
    } else if (Math.abs(el.scrollTop - targetTop) > 2) {
      el.scrollTo({ top: targetTop, behavior: "smooth" });
    }
  }, [selectedIndex, options.length]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || options.length === 0) return;

    const rawIndex = Math.round(el.scrollTop / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(options.length - 1, rawIndex));
    const nextOption = options[clampedIndex];

    if (nextOption && nextOption.value !== value) {
      skipSyncRef.current = true;
      onChange(nextOption.value);
    }
  };

  const handleItemClick = (index: number, optValue: number) => {
    const el = listRef.current;
    if (el) {
      el.scrollTo({ top: index * ITEM_HEIGHT, behavior: "smooth" });
    }
    if (optValue !== value) {
      skipSyncRef.current = true;
      onChange(optValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown" && selectedIndex < options.length - 1) {
      e.preventDefault();
      handleItemClick(selectedIndex + 1, options[selectedIndex + 1].value);
    } else if (e.key === "ArrowUp" && selectedIndex > 0) {
      e.preventDefault();
      handleItemClick(selectedIndex - 1, options[selectedIndex - 1].value);
    }
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
      className="relative z-10 h-[200px] flex-1 overflow-y-auto snap-y snap-mandatory focus:outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none"
    >
      {/* Top padding so first option can center */}
      <div className="h-[80px] shrink-0" aria-hidden="true" />

      {options.map((opt, idx) => {
        const distance = Math.abs(idx - selectedIndex);
        const textStyle =
          distance === 0
            ? "text-base sm:text-lg font-extrabold text-brand-700 scale-105 opacity-100"
            : distance === 1
            ? "text-sm font-semibold text-slate-500 opacity-75"
            : distance === 2
            ? "text-xs font-medium text-slate-400 opacity-45"
            : "text-xs font-normal text-slate-300 opacity-25";

        return (
          <button
            key={opt.value}
            type="button"
            role="option"
            aria-selected={opt.value === value}
            onClick={() => handleItemClick(idx, opt.value)}
            className={`w-full h-10 flex items-center justify-center snap-center transition-all duration-150 cursor-pointer ${textStyle}`}
          >
            {opt.label}
          </button>
        );
      })}

      {/* Bottom padding so last option can center */}
      <div className="h-[80px] shrink-0" aria-hidden="true" />
    </div>
  );
}
