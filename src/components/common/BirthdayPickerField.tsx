"use client";

import { useState } from "react";
import { Calendar, X } from "lucide-react";
import { formatDateOfBirth } from "@/lib/format";
import BirthdayPickerModal from "./BirthdayPickerModal";

interface BirthdayPickerFieldProps {
  id?: string;
  value: string; // "yyyy-MM-dd" or ""
  onChange: (val: string) => void;
  isBn?: boolean;
  size?: "md" | "lg";
  disabled?: boolean;
  placeholder?: string;
}

/**
 * Form input trigger that opens the wheel-style `BirthdayPickerModal`.
 */
export default function BirthdayPickerField({
  id,
  value,
  onChange,
  isBn = false,
  size = "lg",
  disabled = false,
  placeholder,
}: BirthdayPickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  const displayText = value ? formatDateOfBirth(value, isBn) : "";
  const fallbackPlaceholder =
    placeholder || (isBn ? "জন্ম তারিখ নির্বাচন করুন" : "Select date of birth");

  const sizeClass =
    size === "md"
      ? "h-10 px-3 bg-slate-50 text-xs sm:text-sm"
      : "h-12 pl-10 pr-3.5 bg-white text-sm shadow-2xs";

  return (
    <>
      <div className="relative">
        {size === "lg" && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Calendar className="w-4 h-4" />
          </div>
        )}

        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          className={`w-full rounded-xl border border-slate-200 font-medium text-left flex items-center justify-between gap-2 hover:border-slate-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-700/20 transition-all outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${sizeClass}`}
        >
          <span
            className={`truncate ${
              displayText ? "text-slate-900 font-semibold" : "text-slate-400"
            }`}
          >
            {displayText || fallbackPlaceholder}
          </span>

          <span className="flex items-center gap-1 shrink-0">
            {value && !disabled ? (
              <span
                role="button"
                tabIndex={0}
                title={isBn ? "মুছুন" : "Clear"}
                aria-label={isBn ? "জন্ম তারিখ মুছুন" : "Clear birthday"}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange("");
                  }
                }}
                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </span>
            ) : size === "md" ? (
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
            ) : null}
          </span>
        </button>
      </div>

      <BirthdayPickerModal
        isOpen={isOpen}
        value={value}
        isBn={isBn}
        onClose={() => setIsOpen(false)}
        onConfirm={onChange}
      />
    </>
  );
}
