"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type * as LeafletTypes from "leaflet";

interface LeafletMapCanvasProps {
  lat: number;
  lng: number;
  zoom?: number;
  interactive?: boolean;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}

const PIN_HTML = `
  <div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;">
    <svg viewBox="0 0 24 24" width="30" height="30" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35));">
      <path fill="#e11d48" stroke="#ffffff" stroke-width="1.6" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.6" fill="#ffffff"/>
    </svg>
  </div>
`;

/**
 * Lightweight client-only OpenStreetMap canvas using Leaflet (no API key required).
 */
export default function LeafletMapCanvas({
  lat,
  lng,
  zoom = 11,
  interactive = false,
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

    import("leaflet").then((L) => {
      if (!active || !containerRef.current || mapRef.current) return;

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

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      const pinIcon = L.divIcon({
        html: PIN_HTML,
        className: "",
        iconSize: [32, 32],
        iconAnchor: [16, 30],
      });

      const marker = L.marker([lat, lng], {
        icon: pinIcon,
        draggable: interactive,
      }).addTo(map);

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

      setTimeout(() => {
        if (active) map.invalidateSize();
      }, 60);
    });

    return () => {
      active = false;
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
  }, [lat, lng, zoom, interactive]);

  return (
    <div
      ref={containerRef}
      className={`${className} ${interactive ? "cursor-crosshair" : "pointer-events-none"}`}
    />
  );
}
