"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { hasCoordinates } from "@/lib/location";
import LeafletMapCanvas from "./LeafletMapCanvas";

interface LocationCoverBannerProps {
  latitude?: number | null;
  longitude?: number | null;
  locationLabel?: string | null;
  isBn?: boolean;
  heightClassName?: string;
}

/**
 * Profile header cover banner: shows a green-themed live Leaflet map cover
 * pinned to the member's location with their country border highlighted,
 * or falls back to a default club cover photo.
 */
export default function LocationCoverBanner({
  latitude,
  longitude,
  locationLabel,
  isBn = false,
  heightClassName = "h-60 sm:h-72",
}: LocationCoverBannerProps) {
  const showMap = hasCoordinates(latitude, longitude);
  const [detectedCountry, setDetectedCountry] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const showCountryPill =
    Boolean(detectedCountry) &&
    !locationLabel?.toLowerCase().includes(detectedCountry!.toLowerCase());

  return (
    <div
      className={`relative w-full overflow-hidden ${
        showMap ? "bg-brand-50" : "bg-brand-900"
      } ${heightClassName}`}
    >
      {showMap ? (
        <LeafletMapCanvas
          lat={latitude}
          lng={longitude as number}
          zoom={isMobile ? 5.5 : 7}
          interactive={false}
          pinOffsetY={isMobile ? 8 : 10}
          highlightCountry
          onCountryDetected={setDetectedCountry}
          className="absolute inset-0 w-full h-full z-0"
        />
      ) : (
        <Image
          src="/images/default-member-cover.svg"
          alt={isBn ? "ক্লাব প্রোফাইল কভার" : "Club member cover"}
          fill
          unoptimized
          priority
          className="object-cover"
        />
      )}

      {!showMap && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 to-transparent z-10"
        />
      )}

      {showMap && (locationLabel || detectedCountry) && (
        <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs border border-brand-200/90 shadow-sm text-[11px] font-bold text-slate-800 max-w-[54%] sm:max-w-[65%]">
          <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          {locationLabel ? (
            <span className="truncate">{locationLabel}</span>
          ) : (
            <span className="truncate">{detectedCountry}</span>
          )}
          {locationLabel && showCountryPill && (
            <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-brand-700/10 text-brand-800 text-[10px] font-extrabold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-700" aria-hidden="true" />
              {detectedCountry}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
