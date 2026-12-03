"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type * as LeafletTypes from "leaflet";

interface LeafletMapCanvasProps {
  lat: number;
  lng: number;
  zoom?: number;
  interactive?: boolean;
  pinOffsetY?: number;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}

const PIN_HTML = `
  <div style="display:flex;align-items:center;justify-content:center;width:34px;height:34px;">
    <svg viewBox="0 0 24 24" width="32" height="32" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.4));">
      <path fill="#e11d48" stroke="#ffffff" stroke-width="1.6" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.7" fill="#ffffff"/>
    </svg>
  </div>
`;

/**
 * Lightweight client-only OpenStreetMap canvas using Leaflet (no API key required).
 */
export default function LeafletMapCanvas({
  lat,
  lng,
  zoom = 7,
  interactive = false,
  pinOffsetY = 0,
  onPick,
  className = "w-full h-full",
}: LeafletMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletTypes.Map | null>(null);
  const markerRef = useRef<LeafletTypes.Marker | null>(null);
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    let active = true;
    const container = containerRef.current;
    if (!container) return;

    let observer: ResizeObserver | undefined;

    import("leaflet").then((mod) => {
      if (!active || !containerRef.current || mapRef.current) return;

      const L = (mod as unknown as { default?: typeof LeafletTypes }).default ?? mod;
      if (typeof L?.map !== "function") return;

      const map = L.map(containerRef.current, {
        center: [lat, lng],
        zoom,
        zoomControl: interactive,
        attributionControl: true,
        dragging: interactive,
        scrollWheelZoom: interactive,
        doubleClickZoom: interactive,
        boxZoom: interactive,
        keyboard: interactive,
        touchZoom: interactive,
      });

      const cartoKey = process.env.NEXT_PUBLIC_CARTO_API_KEY?.trim();

      if (cartoKey) {
        L.tileLayer(
          `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`,
          {
            subdomains: "abcd",
            maxZoom: 19,
            detectRetina: true,
            attribution: "&copy; OpenStreetMap &copy; CARTO",
          }
        ).addTo(map);
      } else {
        L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
          {
            maxZoom: 18,
            attribution: "Tiles &copy; Esri",
          }
        ).addTo(map);
      }

      const pinIcon = L.divIcon({
        html: PIN_HTML,
        className: "",
        iconSize: [34, 34],
        iconAnchor: [17, 32],
      });

      const marker = L.marker([lat, lng], {
        icon: pinIcon,
        draggable: interactive,
      }).addTo(map);

      if (pinOffsetY !== 0) {
        map.panBy([0, pinOffsetY], { animate: false });
      }

      if (interactive) {
        map.on("click", (e: LeafletTypes.LeafletMouseEvent) => {
          marker.setLatLng(e.latlng);
          onPickRef.current?.(e.latlng.lat, e.latlng.lng);
        });
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onPickRef.current?.(pos.lat, pos.lng);
        });
      }

      mapRef.current = map;
      markerRef.current = marker;

      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(() => {
          if (active) map.invalidateSize({ animate: false });
        });
        observer.observe(containerRef.current);
      }

      setTimeout(() => {
        if (active) map.invalidateSize({ animate: false });
      }, 80);
    });

    return () => {
      active = false;
      observer?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initialize map instance once per mount; coordinate/zoom changes sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    marker.setLatLng([lat, lng]);
    map.setView([lat, lng], zoom, { animate: interactive });
    if (pinOffsetY !== 0) {
      map.panBy([0, pinOffsetY], { animate: false });
    }
  }, [lat, lng, zoom, interactive, pinOffsetY]);

  return (
    <div
      ref={containerRef}
      className={`${className} bg-brand-50 [&_.leaflet-tile-pane]:saturate-[1.15] [&_.leaflet-tile-pane]:contrast-[1.03] ${
        interactive ? "cursor-crosshair" : "pointer-events-none"
      }`}
    />
  );
}
