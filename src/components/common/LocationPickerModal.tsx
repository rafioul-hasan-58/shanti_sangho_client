"use client";

import { useEffect, useState } from "react";
import { Crosshair, Loader2, MapPin, Search, X } from "lucide-react";
import {
  DEFAULT_MAP_CENTER,
  GeolocationLookupError,
  formatCoordinates,
  hasCoordinates,
  requestCurrentBrowserLocation,
  reverseGeocodeLocation,
  searchLocationByName,
  type LocationSearchResult,
} from "@/lib/location";
import LeafletMapCanvas from "./LeafletMapCanvas";
import DetectedLocationConfirm from "./DetectedLocationConfirm";

interface LocationPickerModalProps {
  isOpen: boolean;
  latitude?: number | null;
  longitude?: number | null;
  isBn?: boolean;
  onClose: () => void;
  onConfirm: (coords: { lat: number | null; lng: number | null; label?: string | null }) => void;
}

/**
 * Interactive OpenStreetMap modal allowing members to search, tap, or use GPS
 * to pin their profile map cover location and confirm the detected address.
 */
export default function LocationPickerModal({
  isOpen,
  latitude,
  longitude,
  isBn = false,
  onClose,
  onConfirm,
}: LocationPickerModalProps) {
  const [draftLat, setDraftLat] = useState(DEFAULT_MAP_CENTER.lat);
  const [draftLng, setDraftLng] = useState(DEFAULT_MAP_CENTER.lng);
  const [draftLabel, setDraftLabel] = useState<string | null>(null);
  const [step, setStep] = useState<"map" | "confirm">("map");
  const [detecting, setDetecting] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState<LocationSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep("map");
    setDetecting(false);
    setError(null);
    setResults([]);
    setDraftLabel(null);
    if (hasCoordinates(latitude, longitude)) {
      setDraftLat(latitude);
      setDraftLng(longitude as number);
    } else {
      setDraftLat(DEFAULT_MAP_CENTER.lat);
      setDraftLng(DEFAULT_MAP_CENTER.lng);
    }
  }, [isOpen, latitude, longitude]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearch = async () => {
    if (!searchText.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const items = await searchLocationByName(searchText);
      setResults(items);
      if (items.length === 0) {
        setError(isBn ? "কোনো স্থান পাওয়া যায়নি।" : "No places found.");
      }
    } catch {
      setError(isBn ? "স্থান খোঁজা ব্যর্থ হয়েছে।" : "Location search failed.");
    } finally {
      setSearching(false);
    }
  };

  const handleUseGps = async () => {
    setLocating(true);
    setError(null);
    setResults([]);
    try {
      const { lat, lng } = await requestCurrentBrowserLocation();
      setDraftLat(lat);
      setDraftLng(lng);
      const label = await reverseGeocodeLocation(lat, lng);
      setDraftLabel(label);
    } catch (err) {
      if (err instanceof GeolocationLookupError) {
        if (err.reason === "PERMISSION_DENIED") {
          setError(
            isBn
              ? "লোকেশন অনুমতি বন্ধ আছে। ব্রাউজারের ঠিকানার পাশের আইকন থেকে Location অনুমতি Allow করুন এবং আবার চেষ্টা করুন।"
              : "Location permission is blocked. Tap the site settings icon next to the URL, allow Location access, and try again."
          );
        } else if (err.reason === "INSECURE_CONTEXT") {
          setError(
            isBn
              ? "জিপিএস ব্যবহার করতে HTTPS সংযোগ প্রয়োজন।"
              : "GPS requires a secure HTTPS connection."
          );
        } else if (err.reason === "TIMEOUT") {
          setError(
            isBn
              ? "জিপিএস সিগন্যাল পেতে সময় বেশি লাগছে। ফোনের Location চালু করে আবার চেষ্টা করুন বা সার্চ করুন।"
              : "GPS timed out. Make sure device Location is turned on and try again, or search your city above."
          );
        } else if (err.reason === "UNSUPPORTED") {
          setError(
            isBn
              ? "আপনার ব্রাউজার জিপিএস সাপোর্ট করে না। উপরে সার্চ করে লোকেশন দিন।"
              : "Your browser does not support GPS. Search your area above."
          );
        } else {
          setError(
            isBn
              ? "বর্তমান অবস্থান পাওয়া যায়নি। ফোনের Location/GPS চালু করে আবার চেষ্টা করুন বা ম্যাপে ট্যাপ করুন।"
              : "Could not detect GPS location. Turn on device Location/GPS and retry, or tap on the map."
          );
        }
      } else {
        setError(
          isBn
            ? "লোকেশন পাওয়া যায়নি। অনুগ্রহ করে ম্যাপে ট্যাপ করুন বা সার্চ করুন।"
            : "Unable to get location. Please tap on the map or search above."
        );
      }
    } finally {
      setLocating(false);
    }
  };

  const handleProceedToConfirm = async () => {
    setDetecting(true);
    const resolvedLabel =
      draftLabel || (await reverseGeocodeLocation(draftLat, draftLng));
    setDraftLabel(resolvedLabel || formatCoordinates(draftLat, draftLng));
    setDetecting(false);
    setStep("confirm");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? "ম্যাপে অবস্থান নির্ধারণ" : "Pick Map Location"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-700" />
            <h3 className="text-sm font-extrabold text-slate-900">
              {isBn ? "ম্যাপ কভার অবস্থান নির্ধারণ" : "Set Map Cover Location"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isBn ? "বন্ধ করুন" : "Close"}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step === "confirm" ? (
          <DetectedLocationConfirm
            lat={draftLat}
            lng={draftLng}
            initialLabel={draftLabel || formatCoordinates(draftLat, draftLng)}
            isBn={isBn}
            onBack={() => setStep("map")}
            onConfirm={(finalLabel) => {
              onConfirm({ lat: draftLat, lng: draftLng, label: finalLabel });
              onClose();
            }}
          />
        ) : (
          <>
            <div className="p-4 space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleSearch();
                      }
                    }}
                    placeholder={isBn ? "শহর বা এলাকা খুঁজুন..." : "Search city or area..."}
                    className="w-full h-10 pl-3 pr-9 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:bg-white focus:border-brand-700 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleSearch()}
                    disabled={searching}
                    aria-label={isBn ? "খুঁজুন" : "Search"}
                    className="absolute inset-y-0 right-0 px-2.5 text-slate-500 hover:text-brand-700 cursor-pointer"
                  >
                    {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleUseGps}
                  disabled={locating}
                  className="h-10 px-3 rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isBn ? "বর্তমান অবস্থান" : "Use GPS"}</span>
                </button>
              </div>

              {results.length > 0 && (
                <div className="max-h-32 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
                  {results.map((item, idx) => (
                    <button
                      key={`${item.lat}-${item.lng}-${idx}`}
                      type="button"
                      onClick={() => {
                        setDraftLat(Number(item.lat.toFixed(6)));
                        setDraftLng(Number(item.lng.toFixed(6)));
                        setDraftLabel(item.label.split(",").slice(0, 3).join(",").trim());
                        setResults([]);
                      }}
                      className="w-full px-3 py-2 text-left text-xs text-slate-700 hover:bg-brand-50 cursor-pointer truncate"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

              <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200">
                <LeafletMapCanvas
                  lat={draftLat}
                  lng={draftLng}
                  zoom={12}
                  interactive
                  onPick={(lat, lng) => {
                    setDraftLat(Number(lat.toFixed(6)));
                    setDraftLng(Number(lng.toFixed(6)));
                    setDraftLabel(null);
                    setResults([]);
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{isBn ? "ম্যাপে ক্লিক করুন বা পিন সরান" : "Tap map or drag pin to adjust"}</span>
                <span className="font-mono font-semibold text-slate-700">
                  {formatCoordinates(draftLat, draftLng)}
                </span>
              </div>
            </div>

            <div className="px-4 pb-4 flex items-center justify-between gap-2">
              {hasCoordinates(latitude, longitude) ? (
                <button
                  type="button"
                  onClick={() => {
                    onConfirm({ lat: null, lng: null });
                    onClose();
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  {isBn ? "ম্যাপ পিন মুছুন" : "Remove Pin"}
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  {isBn ? "বাতিল" : "Cancel"}
                </button>
                <button
                  type="button"
                  disabled={detecting}
                  onClick={() => void handleProceedToConfirm()}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {detecting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isBn ? "সাবমিট" : "Confirm Location"}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
