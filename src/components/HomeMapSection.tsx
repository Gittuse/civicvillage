"use client";

import DynamicMap, { type MapMarker } from "./DynamicMap";

// Sample markers for the home page preview
const previewMarkers: MapMarker[] = [
  {
    id: 1,
    lat: 10.8505,
    lng: 76.2711,
    title: "Water Main Burst - 5th & Oak",
    description: "Substantial flooding reported at the intersection. Public Works dispatched.",
    status: "urgent",
    category: "Water Leak",
    district: "Central District",
  },
  {
    id: 2,
    lat: 10.8555,
    lng: 76.2751,
    title: "Street Light Malfunction",
    description: "Multiple lamps out along the river promenade.",
    status: "in_progress",
    category: "Lighting",
    district: "Riverside Park",
  },
  {
    id: 3,
    lat: 10.8455,
    lng: 76.2651,
    title: "Pothole Repair Complete",
    description: "Report #882 has been resolved. Asphalt resurfacing finished.",
    status: "resolved",
    category: "Potholes",
    district: "East Side Heights",
  },
  {
    id: 4,
    lat: 10.8605,
    lng: 76.2811,
    title: "Graffiti on Community Center",
    description: "Vandalism reported on the north wing.",
    status: "reported",
    category: "Graffiti",
    district: "South Common",
  },
  {
    id: 5,
    lat: 10.8425,
    lng: 76.2781,
    title: "Illegal Dumping - North Road",
    description: "Large pile of construction debris dumped near residential area.",
    status: "reported",
    category: "Trash Removal",
    district: "North End",
  },
];

export default function HomeMapSection() {
  return (
    <DynamicMap
      markers={previewMarkers}
      center={[10.8505, 76.2711]}
      zoom={13}
      height="100%"
    />
  );
}
