"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import WheelPickerColumn, { type WheelOption } from "./WheelPickerColumn";

interface BirthdayPickerModalProps {
  isOpen: boolean;
  value: string; // "yyyy-MM-dd" or ""
  isBn?: boolean;
  onClose: () => void;
  onConfirm: (val: string) => void;
}

const MONTHS_EN = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const MONTHS_BN = [
  "জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে",
];

const toBnDigits = (num: number | string): string =>
  String(num).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)] ?? d);

function parseInitialParts(value: string): { year: number; month: number; day: number } {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    if (y >= 1920 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return { year: y, month: m, day: d };
    }
  }
  return { year: 1998, month: 6, day: 24 };
}

/**
 * Wheel-style birthday selection modal ("SET BIRTHDAY") with Year / Month / Day columns.
 */
export default function BirthdayPickerModal({
  isOpen,
  value,
  isBn = false,
  onClose,
  onConfirm,
}: BirthdayPickerModalProps) {
  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  const [year, setYear] = useState(1998);
  const [month, setMonth] = useState(6);
  const [day, setDay] = useState(24);

  useEffect(() => {
    if (!isOpen) return;
    const parts = parseInitialParts(value);
    setYear(Math.min(parts.year, currentYear));
    setMonth(parts.month);
    setDay(parts.day);
  }, [isOpen, value, currentYear]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const yearOptions: WheelOption[] = useMemo(() => {
    const minYear = currentYear - 100;
    const list: WheelOption[] = [];
    for (let y = minYear; y <= currentYear; y++) {
      list.push({ value: y, label: isBn ? toBnDigits(y) : String(y) });
    }
    return list;
  }, [currentYear, isBn]);

  const maxMonth = year === currentYear ? currentMonth : 12;
  const effectiveMonth = Math.min(month, maxMonth);

  const monthOptions: WheelOption[] = useMemo(() => {
    const names = isBn ? MONTHS_BN : MONTHS_EN;
    return names.slice(0, maxMonth).map((label, idx) => ({
      value: idx + 1,
      label,
    }));
  }, [isBn, maxMonth]);

  const daysInMonth = useMemo(() => {
    const monthDays = new Date(Date.UTC(year, effectiveMonth, 0)).getUTCDate();
    if (year === currentYear && effectiveMonth === currentMonth) {
      return Math.min(monthDays, currentDay);
    }
    return monthDays;
  }, [year, effectiveMonth, currentYear, currentMonth, currentDay]);

  const effectiveDay = Math.min(day, daysInMonth);

  const dayOptions: WheelOption[] = useMemo(() => {
    const list: WheelOption[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ value: d, label: isBn ? toBnDigits(d) : String(d) });
    }
    return list;
  }, [daysInMonth, isBn]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    const yyyy = String(year).padStart(4, "0");
    const mm = String(effectiveMonth).padStart(2, "0");
    const dd = String(effectiveDay).padStart(2, "0");
    onConfirm(`${yyyy}-${mm}-${dd}`);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "জন্ম তারিখ নির্ধারণ" : "Set Birthday"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[330px] rounded-3xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative flex items-center justify-center px-5 py-4 border-b border-slate-100">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-600">
            {isBn ? "জন্ম তারিখ" : "Set Birthday"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? "বন্ধ করুন" : "Close"}
            className="absolute right-3.5 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wheel Columns */}
        <div className="relative px-4 py-4">
          {/* Center selection highlight band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-4 right-4 top-1/2 -translate-y-1/2 h-10 rounded-xl bg-brand-50 border border-brand-200/70"
          />

          {/* Subtle top/bottom fade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-4 h-12 bg-gradient-to-b from-white to-transparent z-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 bottom-4 h-12 bg-gradient-to-t from-white to-transparent z-20"
          />

          <div className="relative flex items-center gap-1">
            <WheelPickerColumn
              ariaLabel={isBn ? "বছর" : "Year"}
              options={yearOptions}
              value={year}
              onChange={(nextYear) => {
                setYear(nextYear);
                if (nextYear === currentYear && month > currentMonth) {
                  setMonth(currentMonth);
                }
              }}
            />
            <WheelPickerColumn
              ariaLabel={isBn ? "মাস" : "Month"}
              options={monthOptions}
              value={effectiveMonth}
              onChange={(nextMonth) => setMonth(nextMonth)}
            />
            <WheelPickerColumn
              ariaLabel={isBn ? "দিন" : "Day"}
              options={dayOptions}
              value={effectiveDay}
              onChange={(nextDay) => setDay(nextDay)}
            />
          </div>
        </div>

        {/* Footer Action */}
        <div className="px-5 pb-5 pt-1 space-y-2">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full h-11 rounded-2xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-extrabold uppercase tracking-[0.12em] shadow-md shadow-brand-600/20 transition-all cursor-pointer"
          >
            {isBn ? "নিশ্চিত করুন" : "Submit"}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => {
                onConfirm("");
                onClose();
              }}
              className="w-full py-1.5 text-[11px] font-bold text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            >
              {isBn ? "তারিখ মুছে ফেলুন" : "Clear Birthday"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
