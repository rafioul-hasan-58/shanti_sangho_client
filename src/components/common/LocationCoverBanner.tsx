"use client";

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
 * Profile header cover banner: shows a live OpenStreetMap cover pinned to the
 * member's selected location, or falls back to a default club cover photo.
 */
export default function LocationCoverBanner({
  latitude,
  longitude,
  locationLabel,
  isBn = false,
  heightClassName = "h-44 sm:h-56",
}: LocationCoverBannerProps) {
  const showMap = hasCoordinates(latitude, longitude);

  return (
    <div className={`relative w-full overflow-hidden bg-brand-900 ${heightClassName}`}>
      {showMap ? (
        <LeafletMapCanvas
          lat={latitude}
          lng={longitude as number}
          zoom={11}
          interactive={false}
          className="w-full h-full z-0"
        />
      ) : (
        <Image
          src="/images/default-member-cover.svg"
          alt={isBn ? "ক্লাব প্রোফাইল কভার" : "Club member cover"}
          fill
          priority
          className="object-cover"
        />
      )}

      {/* Subtle bottom vignette so overlapping avatar stands out cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/30 to-transparent z-10"
      />

      {showMap && locationLabel && (
        <div className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200/80 shadow-xs text-[11px] font-bold text-slate-800 max-w-[72%]">
          <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span className="truncate">{locationLabel}</span>
        </div>
      )}
    </div>
  );
}
