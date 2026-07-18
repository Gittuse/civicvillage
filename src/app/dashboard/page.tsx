"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DynamicMap, { type MapMarker } from "@/components/DynamicMap";

interface Report {
  id: number;
  ticketNumber: string;
  category: string;
  description: string;
  aiSummary: string | null;
  severity: string;
  status: string;
  location: string | null;
  district: string | null;
  createdAt: string;
}

interface WeatherData {
  weather: {
    current: {
      temperature: number;
      humidity: number;
      rainfall: number;
      description: string;
    };
  };
  analysis: {
    threshold: number;
    totalExpectedRainfall: number;
    alertStatus: {
      shouldAlert: boolean;
      alertLevel: "warning" | "danger" | "critical" | null;
      reason: string;
    };
    commonDiseases?: string[];
    aiAnalysis?: {
      riskLevel: string;
      waterloggingRisk: boolean;
      diseases: string[];
      precautions: string[];
      alertMessage: string;
    };
  };
}

const sampleReports: Report[] = [
  {
    id: 1,
    ticketNumber: "CV-2024-8841",
    category: "Water Contamination",
    description: "Tap water is brown and smells like chemicals for the past 2 days in the entire block.",
    aiSummary: "Water Contamination - Discolored/Odorous Water - URGENT",
    severity: "critical",
    status: "urgent",
    location: "Sector 4, Main Pipeline",
    district: "North District",
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    ticketNumber: "CV-2024-8840",
    category: "Fever Clusters",
    description: "Five children in our lane have been admitted with high fever and dengue-like symptoms.",
    aiSummary: "Health Alert - Possible Dengue Cluster - High Risk",
    severity: "high",
    status: "investigating",
    location: "Lane 7, East Colony",
    district: "East District",
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    ticketNumber: "CV-2024-8839",
    category: "Flooding/Waterlogging",
    description: "Heavy stagnation of water near the market area. Drains are completely blocked.",
    aiSummary: "Waterlogging - Blocked Drains - Market Area",
    severity: "medium",
    status: "in_progress",
    location: "Central Market",
    district: "Downtown",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 4,
    ticketNumber: "CV-2024-8838",
    category: "Vector Breeding",
    description: "Open garbage dump collecting rainwater, lots of mosquito breeding.",
    aiSummary: "Vector Breeding - Stagnant Water at Dump",
    severity: "low",
    status: "reported",
    location: "Behind Community Hall",
    district: "South Common",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
];

const sampleMapMarkers: MapMarker[] = [
  {
    id: 1,
    lat: 10.8505,
    lng: 76.2711,
    title: "Water Contamination - URGENT",
    description: "Brown/Odorous tap water reported",
    status: "urgent",
    category: "Water Contamination",
    district: "North District",
  },
  {
    id: 2,
    lat: 10.8555,
    lng: 76.2751,
    title: "Health Alert - Fever Cluster",
    description: "Multiple fever/dengue cases reported",
    status: "in_progress",
    category: "Fever Clusters",
    district: "East District",
  },
  {
    id: 3,
    lat: 10.8455,
    lng: 76.2651,
    title: "Waterlogging Hazard",
    description: "Blocked drains, stagnant water",
    status: "in_progress",
    category: "Flooding/Waterlogging",
    district: "Downtown",
  },
  {
    id: 4,
    lat: 10.8605,
    lng: 76.2811,
    title: "Vector Breeding",
    description: "Mosquito breeding at open dump",
    status: "reported",
    category: "Vector Breeding",
    district: "South Common",
  },
];

export default function DashboardPage() {
  const [reports, setReports] = useState<Report[]>(sampleReports);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [activeReport, setActiveReport] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");

  const mapMarkers = useMemo(() => {
    return reports.map((r) => {
      // Deterministic offset based on ID for demo purposes
      const pseudoRand = (r.id * 137) % 100;
      const offsetLat = (pseudoRand / 100 - 0.5) * 0.05;
      const offsetLng = (((pseudoRand * 7) % 100) / 100 - 0.5) * 0.05;
      
      return {
        id: r.id,
        lat: 10.8505 + offsetLat,
        lng: 76.2711 + offsetLng,
        title: r.aiSummary || r.category,
        description: r.description,
        status: r.status as "reported" | "resolved" | "in_progress" | "urgent",
        category: r.category,
        district: r.district || "Unknown",
      };
    });
  }, [reports]);

  // Fetch weather data
  useEffect(() => {
    async function fetchWeather() {
      try {
        const response = await fetch("/api/ai/weather-alert");
        const data = await response.json();
        if (data.success) {
          setWeatherData(data);
        }
      } catch (error) {
        console.error("Weather fetch error:", error);
      }
      setIsLoadingWeather(false);
    }

    fetchWeather();
    // Refresh every 5 minutes
    const interval = setInterval(fetchWeather, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch reports
  useEffect(() => {
    fetch("/api/reports", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.reports?.length > 0) {
          setReports([...data.reports.slice(0, 5), ...sampleReports]);
        }
      })
      .catch(console.error);
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "urgent":
        return { bg: "bg-error", text: "text-on-error", label: "URGENT" };
      case "investigating":
        return { bg: "bg-tertiary", text: "text-on-tertiary", label: "INVESTIGATING" };
      case "in_progress":
        return { bg: "bg-primary", text: "text-on-primary", label: "IN PROGRESS" };
      case "resolved":
        return { bg: "bg-secondary", text: "text-on-secondary", label: "RESOLVED" };
      default:
        return { bg: "bg-outline", text: "text-white", label: "REPORTED" };
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return "error";
      case "high":
        return "warning";
      case "medium":
        return "info";
      default:
        return "check_circle";
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const filteredReports = reports.filter((r) => {
    if (filter === "all") return true;
    if (filter === "urgent") return r.severity === "critical" || r.severity === "high";
    if (filter === "health") return r.category === "Health Issue";
    return r.status === filter;
  });

  return (
    <>
      <Header />
      <main className="min-h-screen bg-surface-container-low">
        {/* Weather Alert Banner */}
        {weatherData?.analysis?.alertStatus?.shouldAlert && (
          <div
            className={`py-4 px-6 ${
              weatherData.analysis.alertStatus.alertLevel === "critical"
                ? "bg-error text-on-error"
                : weatherData.analysis.alertStatus.alertLevel === "danger"
                ? "bg-tertiary text-on-tertiary"
                : "bg-tertiary-fixed text-on-tertiary-fixed"
            }`}
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-2xl animate-pulse">warning</span>
                <div>
                  <p className="font-bold">
                    {weatherData.analysis.alertStatus.alertLevel?.toUpperCase()} WEATHER ALERT
                  </p>
                  <p className="text-sm opacity-90">{weatherData.analysis.alertStatus.reason}</p>
                </div>
              </div>
              <Link
                href="/alerts"
                className="px-4 py-2 bg-white/20 rounded-lg text-sm font-semibold hover:bg-white/30 transition-all"
              >
                View Details
              </Link>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 md:px-10 py-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="headline-font text-2xl md:text-3xl font-bold text-on-surface">
                Environmental Health Surveillance
              </h1>
              <p className="text-on-surface-variant">
                Real-time outbreak detection & correlation • Powered by Gemma AI
              </p>
            </div>
            <Link
              href="/report"
              className="bg-primary text-on-primary px-6 py-3 rounded-xl font-semibold flex items-center gap-2 hover:brightness-110 transition-all w-fit"
            >
              <span className="material-symbols-outlined">add_alert</span>
              Submit Report
            </Link>
          </div>

          {/* Hackathon Demo Tools */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-4 mb-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary">campaign</span>
              <h2 className="text-lg font-bold text-on-surface">Hackathon Demo Tools</h2>
            </div>
            <p className="text-sm text-on-surface-variant mb-4">
              Use these shortcuts to demonstrate the project's real-time capabilities to judges without typing manually.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={async () => {
                  const demoReport = {
                    category: "Health Issue",
                    description: "CRITICAL ALERT: 10 people in Sector 4 suddenly collapsed with severe vomiting and high fever. Requires immediate medical intervention and quarantine protocols.",
                    location: "Sector 4, Main Square",
                  };
                  alert("Submitting Critical Demo Report... The AI will analyze this and trigger the physical SMS alert via ADB.");
                  
                  try {
                    // First analyze with AI (this will mark it critical)
                    const aiRes = await fetch("/api/ai/report-analysis", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(demoReport),
                    });
                    const aiData = await aiRes.json();
                    
                    if (aiData.success) {
                      // Then submit to reports (this will trigger SMS)
                      const submitRes = await fetch("/api/reports", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(aiData.analysis),
                      });
                      
                      if (submitRes.ok) {
                        alert("Success! Check your Android phone - the SMS should be sending. The map will update automatically.");
                      }
                    }
                  } catch (e) {
                    alert("Demo failed: " + e);
                  }
                }}
                className="bg-error text-on-error px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:brightness-110 transition-all text-sm"
              >
                <span className="material-symbols-outlined text-sm">sms_failed</span>
                Trigger SMS Alert (Critical Report)
              </button>

              <button
                onClick={async () => {
                  alert("Sending Historical Weather Pattern to Gemma 4... It will analyze the 10-year context and trigger an SMS warning.");
                  try {
                    const aiRes = await fetch("/api/ai/weather-alert", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        totalRainfall: 195.5,
                        targetPhone: "9067605917", // Hardcoded target for the demo as requested
                        forecast: [
                          { day: "Mon", rainfall: 40.0 },
                          { day: "Tue", rainfall: 85.5 },
                          { day: "Wed", rainfall: 150.0 }, // severe acceleration
                        ]
                      }),
                    });
                    const aiData = await aiRes.json();
                    if (aiData.success) {
                      alert(`Gemma 4 Analysis Complete!\n\nRisk: ${aiData.analysis.riskLevel.toUpperCase()}\nMessage Generated: "${aiData.analysis.alertMessage}"\n\nThe SMS is now being sent via ADB to 9067605917.`);
                      setWeatherData((prev: any) => ({
                        ...prev,
                        analysis: {
                          alertStatus: {
                            shouldAlert: true,
                            alertLevel: "critical",
                            reason: "Historical 10-year pattern match: High risk of clogging and disease outbreak detected by Gemma 4."
                          },
                          aiAnalysis: aiData.analysis
                        }
                      }));
                    }
                  } catch (e) {
                    alert("Demo failed: " + e);
                  }
                }}
                className="bg-tertiary text-on-tertiary px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:brightness-110 transition-all text-sm"
              >
                <span className="material-symbols-outlined text-sm">thunderstorm</span>
                Simulate Weather Outbreak Pattern (Triggers SMS)
              </button>
              
              <button
                onClick={async () => {
                  const demoReport = {
                    category: "Water Contamination",
                    description: "Minor leak in the community water pipe near the park. Water is pooling but not contaminated.",
                    location: "Community Park",
                  };
                  try {
                    const aiRes = await fetch("/api/ai/report-analysis", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(demoReport),
                    });
                    const aiData = await aiRes.json();
                    if (aiData.success) {
                      await fetch("/api/reports", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(aiData.analysis),
                      });
                      alert("Low severity report submitted. Map will update, but NO SMS will be sent.");
                    }
                  } catch (e) {
                    alert("Demo failed: " + e);
                  }
                }}
                className="bg-surface-container-high text-on-surface px-4 py-2 rounded-lg font-semibold flex items-center gap-2 hover:brightness-95 transition-all text-sm border border-outline-variant"
              >
                <span className="material-symbols-outlined text-sm">water_drop</span>
                Trigger Low Severity (No SMS)
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-outline-variant">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-fixed rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary">assignment</span>
                </div>
                <div>
                  <p className="text-2xl font-bold">{reports.length}</p>
                  <p className="text-xs text-on-surface-variant">Total Reports</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-outline-variant">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-error-container rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-error">warning</span>
                </div>
                <div>
                  <p className="text-2xl font-bold text-error">
                    {reports.filter((r) => r.severity === "critical" || r.severity === "high").length}
                  </p>
                  <p className="text-xs text-on-surface-variant">Critical</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-outline-variant">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary-container rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary">check_circle</span>
                </div>
                <div>
                  <p className="text-2xl font-bold text-secondary">
                    {reports.filter((r) => r.status === "resolved").length}
                  </p>
                  <p className="text-xs text-on-surface-variant">Resolved</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-outline-variant">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-tertiary-fixed rounded-lg flex items-center justify-center">
                  <span className="material-symbols-outlined text-tertiary">thermostat</span>
                </div>
                <div>
                  {isLoadingWeather ? (
                    <div className="w-16 h-6 bg-surface-container animate-pulse rounded"></div>
                  ) : (
                    <p className="text-2xl font-bold">{weatherData?.weather?.current?.temperature || "--"}°C</p>
                  )}
                  <p className="text-xs text-on-surface-variant">
                    {weatherData?.weather?.current?.description || "Loading..."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Map Section */}
            <div className="lg:col-span-2 bg-white rounded-2xl overflow-hidden shadow-sm border border-outline-variant">
              <div className="p-4 border-b border-outline-variant flex items-center justify-between">
                <h2 className="font-semibold text-on-surface flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">map</span>
                  Live Report Map
                </h2>
                <span className="text-xs text-on-surface-variant">OpenStreetMap</span>
              </div>
              <div className="h-[400px]">
                <DynamicMap
                  markers={mapMarkers}
                  center={[10.8505, 76.2711]}
                  zoom={13}
                  height="100%"
                  onMarkerClick={(marker) => setActiveReport(marker.id)}
                  selectedMarkerId={activeReport}
                />
              </div>
            </div>

            {/* Weather & Alerts Panel */}
            <div className="space-y-4">
              {/* Weather Card */}
              <div className="bg-gradient-to-br from-primary to-primary-container rounded-2xl p-5 text-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Weather Analysis</h3>
                  <span className="material-symbols-outlined">cloud</span>
                </div>
                {isLoadingWeather ? (
                  <div className="space-y-2">
                    <div className="h-8 bg-white/20 rounded animate-pulse"></div>
                    <div className="h-4 bg-white/20 rounded w-2/3 animate-pulse"></div>
                  </div>
                ) : weatherData ? (
                  <>
                    <p className="text-4xl font-bold mb-1">
                      {weatherData.weather.current.temperature}°C
                    </p>
                    <p className="text-sm opacity-80 mb-4">
                      {weatherData.weather.current.description} • Humidity:{" "}
                      {weatherData.weather.current.humidity}%
                    </p>
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-xs opacity-80 mb-1">Rainfall Analysis (Gemma AI)</p>
                      <p className="text-sm">
                        Expected: {weatherData.analysis.totalExpectedRainfall}mm / Threshold:{" "}
                        {weatherData.analysis.threshold}mm
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="text-sm opacity-80">Unable to load weather data</p>
                )}
              </div>

              {/* Disease Risk Card */}
              {weatherData?.analysis?.commonDiseases && weatherData.analysis.commonDiseases.length > 0 && (
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-outline-variant">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-error">health_and_safety</span>
                    <h3 className="font-semibold text-on-surface">Health Risks</h3>
                  </div>
                  <p className="text-xs text-on-surface-variant mb-3">
                    Based on historical waterlogging data
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {weatherData.analysis.commonDiseases.map((disease, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-error-container text-on-error-container text-xs rounded-full"
                      >
                        {disease}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Precautions */}
              {weatherData?.analysis?.aiAnalysis?.precautions && weatherData.analysis.aiAnalysis.precautions.length > 0 && (
                <div className="bg-tertiary-fixed/30 rounded-2xl p-5 border border-tertiary/20">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-tertiary">tips_and_updates</span>
                    <h3 className="font-semibold text-on-surface">AI Precautions</h3>
                  </div>
                  <ul className="space-y-2 text-sm text-on-surface-variant">
                    {weatherData.analysis.aiAnalysis.precautions.map((precaution, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-tertiary text-sm mt-0.5">
                          check
                        </span>
                        {precaution}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Reports List */}
          <div className="mt-6 bg-white rounded-2xl shadow-sm border border-outline-variant overflow-hidden">
            {/* Filters */}
            <div className="p-4 border-b border-outline-variant flex flex-wrap items-center gap-3">
              <h2 className="font-semibold text-on-surface mr-4">Recent Reports</h2>
              {["all", "urgent", "health", "in_progress", "resolved"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-sm transition-all ${
                    filter === f
                      ? "bg-primary text-on-primary"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                  }`}
                >
                  {f === "all"
                    ? "All"
                    : f === "urgent"
                    ? "🔴 Critical"
                    : f === "health"
                    ? "🏥 Health"
                    : f === "in_progress"
                    ? "In Progress"
                    : "Resolved"}
                </button>
              ))}
            </div>

            {/* Report Cards */}
            <div className="divide-y divide-outline-variant">
              {filteredReports.map((report) => {
                const badge = getStatusBadge(report.status);
                return (
                  <div
                    key={report.id}
                    onClick={() => setActiveReport(report.id)}
                    className={`p-4 hover:bg-surface-container-low cursor-pointer transition-all ${
                      activeReport === report.id ? "bg-primary-fixed/10" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            report.severity === "critical"
                              ? "bg-error-container"
                              : report.severity === "high"
                              ? "bg-tertiary-fixed"
                              : "bg-surface-container"
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined ${
                              report.severity === "critical"
                                ? "text-error"
                                : report.severity === "high"
                                ? "text-tertiary"
                                : "text-outline"
                            }`}
                          >
                            {getSeverityIcon(report.severity)}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`${badge.bg} ${badge.text} px-2 py-0.5 rounded text-[10px] font-bold`}
                            >
                              {badge.label}
                            </span>
                            <span className="text-xs text-outline">{report.ticketNumber}</span>
                            <span className="text-xs text-outline">•</span>
                            <span className="text-xs text-outline">
                              {formatTimeAgo(report.createdAt)}
                            </span>
                          </div>
                          <h4 className="font-semibold text-on-surface mt-1">
                            {report.aiSummary || report.category}
                          </h4>
                          <p className="text-sm text-on-surface-variant line-clamp-1">
                            {report.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="material-symbols-outlined text-outline text-sm">
                              location_on
                            </span>
                            <span className="text-xs text-on-surface-variant">
                              {report.district || report.location}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* View All Link */}
            <div className="p-4 border-t border-outline-variant text-center">
              <Link
                href="/alerts"
                className="text-primary font-semibold text-sm hover:underline inline-flex items-center gap-1"
              >
                View All Reports & Alerts
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
