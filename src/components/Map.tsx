"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapMarker {
  id: number;
  lat: number;
  lng: number;
  title: string;
  description: string;
  status: "urgent" | "in_progress" | "resolved" | "reported";
  category: string;
  district?: string;
  createdAt?: string;
}

interface MapProps {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  onMarkerClick?: (marker: MapMarker) => void;
  selectedMarkerId?: number | null;
}

const getMarkerIcon = (status: string) => {
  const colors: Record<string, { bg: string; border: string }> = {
    urgent: { bg: "#8c2200", border: "#ffdbd1" },
    in_progress: { bg: "#003fb1", border: "#dbe1ff" },
    resolved: { bg: "#006c4b", border: "#96f6c8" },
    reported: { bg: "#1a56db", border: "#b5c4ff" },
  };

  const color = colors[status] || colors.reported;

  const svgIcon = `
    <svg width="36" height="48" viewBox="0 0 36 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 0C8.06 0 0 8.06 0 18C0 31.5 18 48 18 48C18 48 36 31.5 36 18C36 8.06 27.94 0 18 0Z" fill="${color.bg}"/>
      <circle cx="18" cy="18" r="8" fill="${color.border}"/>
    </svg>
  `;

  return L.divIcon({
    html: svgIcon,
    className: "custom-marker",
    iconSize: [36, 48],
    iconAnchor: [18, 48],
    popupAnchor: [0, -48],
  });
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "urgent":
      return { label: "URGENT", color: "#8c2200", bg: "#ffdbd1" };
    case "in_progress":
      return { label: "IN PROGRESS", color: "#003fb1", bg: "#dbe1ff" };
    case "resolved":
      return { label: "RESOLVED", color: "#006c4b", bg: "#96f6c8" };
    default:
      return { label: "REPORTED", color: "#1a56db", bg: "#b5c4ff" };
  }
};

const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case "potholes":
      return "construction";
    case "lighting":
      return "lightbulb";
    case "water leak":
      return "water_drop";
    case "graffiti":
      return "format_paint";
    case "trash removal":
      return "delete";
    default:
      return "report_problem";
  }
};

export default function Map({
  markers,
  center = [10.8505, 76.2711], // Kerala, India as default (like Chavarundo)
  zoom = 12,
  height = "100%",
  onMarkerClick,
  selectedMarkerId,
}: MapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const [isMapReady, setIsMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        attributionControl: true,
        zoomControl: true,
      }).setView(center, zoom);

      // Add OpenStreetMap tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapRef.current);

      // Add zoom control to top-right
      mapRef.current.zoomControl.setPosition("topright");

      setIsMapReady(true);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers
  useEffect(() => {
    if (!mapRef.current || !isMapReady) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => {
      mapRef.current!.removeLayer(marker);
    });
    markersRef.current = [];

    // Add new markers
    markers.forEach((markerData) => {
      const statusInfo = getStatusLabel(markerData.status);
      const categoryIcon = getCategoryIcon(markerData.category);

      const popupContent = `
        <div style="min-width: 220px; font-family: 'Inter', sans-serif;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="
              background: ${statusInfo.bg};
              color: ${statusInfo.color};
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
              font-weight: bold;
              letter-spacing: 0.5px;
            ">${statusInfo.label}</span>
            <span style="font-size: 11px; color: #737686;">
              ${markerData.createdAt ? new Date(markerData.createdAt).toLocaleDateString() : "Recently"}
            </span>
          </div>
          <div style="display: flex; align-items: flex-start; gap: 12px;">
            <div style="
              width: 40px;
              height: 40px;
              background: #e5eeff;
              border-radius: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              flex-shrink: 0;
            ">
              <span class="material-symbols-outlined" style="color: #003fb1; font-size: 20px;">${categoryIcon}</span>
            </div>
            <div style="flex: 1;">
              <h4 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600; color: #121c28;">
                ${markerData.title}
              </h4>
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #434654; line-height: 1.4;">
                ${markerData.description.substring(0, 100)}${markerData.description.length > 100 ? "..." : ""}
              </p>
              ${
                markerData.district
                  ? `
                <div style="display: flex; align-items: center; gap: 4px; font-size: 11px; color: #737686;">
                  <span class="material-symbols-outlined" style="font-size: 14px;">location_on</span>
                  ${markerData.district}
                </div>
              `
                  : ""
              }
            </div>
          </div>
        </div>
      `;

      const marker = L.marker([markerData.lat, markerData.lng], {
        icon: getMarkerIcon(markerData.status),
      });

      marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: "custom-popup",
      });

      marker.on("click", () => {
        if (onMarkerClick) {
          onMarkerClick(markerData);
        }
      });

      marker.addTo(mapRef.current!);
      markersRef.current.push(marker);
    });
  }, [markers, isMapReady, onMarkerClick]);

  // Pan to selected marker
  useEffect(() => {
    if (!mapRef.current || !isMapReady || selectedMarkerId === null || selectedMarkerId === undefined) return;

    const selectedMarker = markers.find((m) => m.id === selectedMarkerId);
    if (selectedMarker) {
      mapRef.current.setView([selectedMarker.lat, selectedMarker.lng], 15, {
        animate: true,
      });

      // Open popup for the selected marker
      const markerIndex = markers.findIndex((m) => m.id === selectedMarkerId);
      if (markerIndex >= 0 && markersRef.current[markerIndex]) {
        markersRef.current[markerIndex].openPopup();
      }
    }
  }, [selectedMarkerId, markers, isMapReady]);

  return (
    <div
      ref={mapContainerRef}
      style={{ height, width: "100%", borderRadius: "inherit" }}
      className="z-0"
    />
  );
}
