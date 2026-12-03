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
  heightClassName = "h-60 sm:h-72",
}: LocationCoverBannerProps) {
  const showMap = hasCoordinates(latitude, longitude);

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
          zoom={8}
          interactive={false}
          pinOffsetY={24}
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

      {/* Subtle bottom fade so overlapping avatar stands out cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/25 to-transparent z-10"
      />

      {showMap && locationLabel && (
        <div className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-sm text-[11px] font-bold text-slate-800 max-w-[65%]">
          <MapPin className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span className="truncate">{locationLabel}</span>
        </div>
      )}
    </div>
  );
}
