"use client";

import { useState } from "react";
import { MapPin, X } from "lucide-react";
import { formatCoordinates, hasCoordinates } from "@/lib/location";
import LocationPickerModal from "./LocationPickerModal";

interface LocationPickerFieldProps {
  latitude: number | null;
  longitude: number | null;
  isBn?: boolean;
  size?: "md" | "lg";
  disabled?: boolean;
  onChange: (coords: { lat: number | null; lng: number | null; label?: string | null }) => void;
}

/**
 * Form field trigger opening the interactive OpenStreetMap location picker modal.
 */
export default function LocationPickerField({
  latitude,
  longitude,
  isBn = false,
  size = "lg",
  disabled = false,
  onChange,
}: LocationPickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pinned = hasCoordinates(latitude, longitude);

  const sizeClass =
    size === "md"
      ? "h-10 px-3 bg-slate-50 text-xs sm:text-sm"
      : "h-12 pl-10 pr-3.5 bg-white text-sm shadow-2xs";

  return (
    <>
      <div className="relative">
        {size === "lg" && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <MapPin className="w-4 h-4 text-brand-700" />
          </div>
        )}

        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(true)}
          className={`w-full rounded-xl border border-slate-200 font-medium text-left flex items-center justify-between gap-2 hover:border-slate-300 focus:border-brand-700 focus:ring-2 focus:ring-brand-700/20 transition-all outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${sizeClass}`}
        >
          <span className={`truncate ${pinned ? "text-slate-900 font-semibold" : "text-slate-400"}`}>
            {pinned
              ? `${isBn ? "পিন করা:" : "Pinned:"} ${formatCoordinates(latitude, longitude as number)}`
              : isBn
                ? "কভার ফটোর জন্য ম্যাপ থেকে অবস্থান নির্বাচন করুন"
                : "Pin location on map for profile cover"}
          </span>

          <span className="flex items-center gap-1.5 shrink-0">
            {pinned && !disabled ? (
              <span
                role="button"
                tabIndex={0}
                title={isBn ? "মুছুন" : "Clear"}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange({ lat: null, lng: null });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange({ lat: null, lng: null });
                  }
                }}
                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="text-[11px] font-bold text-brand-700 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-full">
                {isBn ? "ম্যাপ" : "Map"}
              </span>
            )}
          </span>
        </button>
      </div>

      <LocationPickerModal
        isOpen={isOpen}
        latitude={latitude}
        longitude={longitude}
        isBn={isBn}
        onClose={() => setIsOpen(false)}
        onConfirm={onChange}
      />
    </>
  );
}
