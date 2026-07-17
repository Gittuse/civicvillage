"use client";

import dynamic from "next/dynamic";
import type { MapMarker } from "./Map";

const Map = dynamic(() => import("./Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-surface-dim">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-on-surface-variant">Loading map...</p>
      </div>
    </div>
  ),
});

interface DynamicMapProps {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  onMarkerClick?: (marker: MapMarker) => void;
  selectedMarkerId?: number | null;
}

export default function DynamicMap(props: DynamicMapProps) {
  return <Map {...props} />;
}

export type { MapMarker };
