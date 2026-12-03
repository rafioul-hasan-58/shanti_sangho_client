"use client";

import { useState } from "react";
import { CheckCircle2, MapPin } from "lucide-react";
import { formatCoordinates } from "@/lib/location";

interface DetectedLocationConfirmProps {
  lat: number;
  lng: number;
  initialLabel: string;
  isBn?: boolean;
  onBack: () => void;
  onConfirm: (finalLabel: string) => void;
}

/**
 * Confirmation step shown after picking a pin on the map, displaying the
 * detected place name before applying it to coordinates + Current Location.
 */
export default function DetectedLocationConfirm({
  lat,
  lng,
  initialLabel,
  isBn = false,
  onBack,
  onConfirm,
}: DetectedLocationConfirmProps) {
  const [label, setLabel] = useState(initialLabel);

  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col items-center text-center space-y-2.5">
        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 border border-brand-200 flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h4 className="text-base font-extrabold text-slate-900">
          {isBn ? "আপনার লোকেশন শনাক্ত করা হয়েছে" : "Your location is detected"}
        </h4>
        <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
          {isBn
            ? "নিশ্চিত করলে এটি আপনার ম্যাপ কভার এবং বর্তমান ঠিকানা হিসেবে সেট হবে।"
            : "Confirm below to save this pin and update your Current Location field."}
        </p>
      </div>

      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
        <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-rose-600" />
          <span>{isBn ? "শনাক্তকৃত ঠিকানা" : "Detected Location"}</span>
        </label>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={isBn ? "যেমন: মানোনা, শ্রীপুর, গাজীপুর" : "e.g. Manona, Sreepur, Dhaka"}
          className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-900 focus:border-brand-700 outline-none"
        />
        <p className="text-[11px] font-mono text-slate-400">
          {formatCoordinates(lat, lng)}
        </p>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
        >
          {isBn ? "ম্যাপে ফিরুন" : "Back"}
        </button>
        <button
          type="button"
          onClick={() => onConfirm(label.trim() || formatCoordinates(lat, lng))}
          className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold cursor-pointer"
        >
          {isBn ? "নিশ্চিত করুন" : "Confirm"}
        </button>
      </div>
    </div>
  );
}
