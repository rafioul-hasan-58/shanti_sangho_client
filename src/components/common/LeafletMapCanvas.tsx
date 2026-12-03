"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type * as LeafletTypes from "leaflet";
import {
  createCountryInverseMaskFeature,
  detectCountryForCoordinates,
  type CountryFeature,
} from "@/lib/countryGeo";

interface LeafletMapCanvasProps {
  lat: number;
  lng: number;
  zoom?: number;
  interactive?: boolean;
  pinOffsetY?: number;
  highlightCountry?: boolean;
  onCountryDetected?: (countryName: string | null) => void;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
}

const PIN_HTML = `
  <div style="position:relative;display:flex;align-items:center;justify-content:center;width:40px;height:40px;">
    <span style="position:absolute;bottom:2px;width:18px;height:8px;border-radius:9999px;background:rgba(225,29,72,0.28);filter:blur(1px);"></span>
    <svg viewBox="0 0 24 24" width="34" height="34" style="position:relative;filter:drop-shadow(0 4px 8px rgba(15,23,42,0.32));">
      <path fill="#e11d48" stroke="#ffffff" stroke-width="1.6" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
      <circle cx="12" cy="9" r="2.8" fill="#ffffff"/>
    </svg>
  </div>
`;

type LeafletModule = typeof LeafletTypes;
type GeoJsonInput = Parameters<LeafletModule["geoJSON"]>[0];

function renderCountryHighlight(
  L: LeafletModule,
  layerGroup: LeafletTypes.LayerGroup,
  country: CountryFeature,
  interactive: boolean
) {
  layerGroup.clearLayers();

  L.geoJSON(createCountryInverseMaskFeature(country) as unknown as GeoJsonInput, {
    pane: "countryMaskPane",
    interactive: false,
    style: {
      stroke: false,
      fillColor: "#f8fafc",
      fillOpacity: interactive ? 0.16 : 0.28,
      fillRule: "evenodd",
    },
  }).addTo(layerGroup);

  L.geoJSON(country as unknown as GeoJsonInput, {
    pane: "countryBorderPane",
    interactive: false,
    style: {
      color: "#16a34a",
      weight: 4.5,
      opacity: 0.14,
      fill: false,
      lineJoin: "round",
      lineCap: "round",
    },
  }).addTo(layerGroup);

  L.geoJSON(country as unknown as GeoJsonInput, {
    pane: "countryBorderPane",
    interactive: false,
    style: {
      color: "#047857",
      weight: interactive ? 1.25 : 1.4,
      opacity: 0.58,
      fillColor: "#16a34a",
      fillOpacity: interactive ? 0.05 : 0.11,
      lineJoin: "round",
      lineCap: "round",
    },
  }).addTo(layerGroup);
}

/**
 * Lightweight client-only Leaflet map canvas with CARTO Voyager green botanical theme
 * and automatic country border highlighting for the pinned coordinates.
 */
export default function LeafletMapCanvas({
  lat,
  lng,
  zoom = 7,
  interactive = false,
  pinOffsetY = 0,
  highlightCountry = true,
  onCountryDetected,
  onPick,
  className = "w-full h-full",
}: LeafletMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const mapRef = useRef<LeafletTypes.Map | null>(null);
  const markerRef = useRef<LeafletTypes.Marker | null>(null);
  const countryLayerRef = useRef<LeafletTypes.LayerGroup | null>(null);
  const activeCountryIsoRef = useRef<string | null>(null);
  const onPickRef = useRef(onPick);
  const onCountryDetectedRef = useRef(onCountryDetected);
  const latestViewRef = useRef({ lat, lng, zoom, pinOffsetY });
  onPickRef.current = onPick;
  onCountryDetectedRef.current = onCountryDetected;
  latestViewRef.current = { lat, lng, zoom, pinOffsetY };

  useEffect(() => {
    let active = true;
    const container = containerRef.current;
    if (!container) return;

    let observer: ResizeObserver | undefined;

    import("leaflet").then((mod) => {
      if (!active || !containerRef.current || mapRef.current) return;

      const L = (mod as unknown as { default?: LeafletModule }).default ?? mod;
      if (typeof L?.map !== "function") return;

      const view = latestViewRef.current;
      const map = L.map(containerRef.current, {
        center: [view.lat, view.lng],
        zoom: view.zoom,
        zoomSnap: 0.5,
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

      const maskPane = map.createPane("countryMaskPane");
      maskPane.style.zIndex = "340";
      maskPane.style.pointerEvents = "none";

      const borderPane = map.createPane("countryBorderPane");
      borderPane.style.zIndex = "360";
      borderPane.style.pointerEvents = "none";

      const countryLayerGroup = L.layerGroup().addTo(map);

      const pinIcon = L.divIcon({
        html: PIN_HTML,
        className: "",
        iconSize: [40, 40],
        iconAnchor: [20, 35],
      });

      const marker = L.marker([view.lat, view.lng], {
        icon: pinIcon,
        draggable: interactive,
      }).addTo(map);

      if (view.pinOffsetY !== 0) {
        map.panBy([0, view.pinOffsetY], { animate: false });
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

      leafletRef.current = L;
      mapRef.current = map;
      markerRef.current = marker;
      countryLayerRef.current = countryLayerGroup;
      activeCountryIsoRef.current = null;

      if (highlightCountry) {
        detectCountryForCoordinates(view.lat, view.lng).then((country) => {
          if (!active || countryLayerRef.current !== countryLayerGroup) return;
          onCountryDetectedRef.current?.(country?.properties.name ?? null);
          const nextIso = country?.properties.iso ?? null;
          activeCountryIsoRef.current = nextIso;
          if (country) {
            renderCountryHighlight(L, countryLayerGroup, country, interactive);
          }
        });
      }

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
      leafletRef.current = null;
      mapRef.current = null;
      markerRef.current = null;
      countryLayerRef.current = null;
      activeCountryIsoRef.current = null;
    };
    // Initialize map instance once per mount; coordinate/zoom changes sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactive]);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const marker = markerRef.current;
    const countryLayerGroup = countryLayerRef.current;
    if (!L || !map || !marker) return;

    marker.setLatLng([lat, lng]);
    map.setView([lat, lng], zoom, { animate: interactive });
    if (pinOffsetY !== 0) {
      map.panBy([0, pinOffsetY], { animate: false });
    }

    if (!countryLayerGroup) return;
    if (!highlightCountry) {
      activeCountryIsoRef.current = null;
      countryLayerGroup.clearLayers();
      onCountryDetectedRef.current?.(null);
      return;
    }

    let cancelled = false;
    detectCountryForCoordinates(lat, lng).then((country) => {
      if (cancelled || countryLayerRef.current !== countryLayerGroup) return;
      onCountryDetectedRef.current?.(country?.properties.name ?? null);
      const nextIso = country?.properties.iso ?? null;
      if (activeCountryIsoRef.current === nextIso) return;
      activeCountryIsoRef.current = nextIso;
      if (country) {
        renderCountryHighlight(L, countryLayerGroup, country, interactive);
      } else {
        countryLayerGroup.clearLayers();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [lat, lng, zoom, interactive, pinOffsetY, highlightCountry]);

  return (
    <div
      ref={containerRef}
      className={`${className} ss-green-map bg-brand-50 ${
        interactive ? "cursor-crosshair" : "pointer-events-none"
      }`}
    />
  );
}
