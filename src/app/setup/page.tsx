"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";

export default function SetupPage() {
  const [seedStatus, setSeedStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [seedResult, setSeedResult] = useState<string>("");
  const [apiKeyStatus, setApiKeyStatus] = useState<"unknown" | "checking" | "valid" | "missing">("unknown");

  const handleSeedDatabase = async () => {
    setSeedStatus("loading");
    try {
      const response = await fetch("/api/seed", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        setSeedStatus("success");
        setSeedResult(`Seeded ${data.data.reports} reports and ${data.data.alerts} alerts`);
      } else {
        setSeedStatus("error");
        setSeedResult(data.error || "Failed to seed database");
      }
    } catch (error) {
      setSeedStatus("error");
      setSeedResult(String(error));
    }
  };

  const checkApiKey = async () => {
    setApiKeyStatus("checking");
    try {
      const response = await fetch("/api/ai/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: "Test report for API key validation" }),
      });
      const data = await response.json();
      if (data.success && data.analysis) {
        setApiKeyStatus("valid");
      } else {
        setApiKeyStatus("missing");
      }
    } catch {
      setApiKeyStatus("missing");
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-surface-container-low py-12">
        <div className="max-w-4xl mx-auto px-4 md:px-10">
          <div className="text-center mb-12">
            <h1 className="headline-font text-3xl font-bold text-on-surface mb-2">
              🛠️ Hackathon Setup
            </h1>
            <p className="text-on-surface-variant">
              Configure and test your CivicVillage deployment
            </p>
          </div>

          <div className="space-y-6">
            {/* Gemini API Key Status */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-on-surface text-lg mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">key</span>
                    Gemini API Key
                  </h2>
                  <p className="text-sm text-on-surface-variant mb-4">
                    Required for AI-powered report analysis and weather predictions.
                  </p>
                  <div className="bg-surface-container p-4 rounded-lg text-sm font-mono mb-4">
                    <p className="text-on-surface-variant mb-2">Add to your environment:</p>
                    <code className="text-primary">GEMINI_API_KEY=your_key_here</code>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    Get a free key at{" "}
                    <a
                      href="https://aistudio.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      aistudio.google.com
                    </a>
                    {" "}(15 requests/min free tier)
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={checkApiKey}
                    disabled={apiKeyStatus === "checking"}
                    className="px-4 py-2 bg-primary text-on-primary rounded-lg font-semibold text-sm hover:brightness-110 disabled:opacity-50"
                  >
                    {apiKeyStatus === "checking" ? "Checking..." : "Test API Key"}
                  </button>
                  {apiKeyStatus === "valid" && (
                    <span className="text-secondary text-sm flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      API Key Valid
                    </span>
                  )}
                  {apiKeyStatus === "missing" && (
                    <span className="text-error text-sm flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">error</span>
                      API Key Missing/Invalid
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Database Seeding */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-on-surface text-lg mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary">database</span>
                    Seed Demo Data
                  </h2>
                  <p className="text-sm text-on-surface-variant mb-4">
                    Populate the database with sample reports and alerts for demonstration.
                  </p>
                  <ul className="text-sm text-on-surface-variant space-y-1">
                    <li>• 8 sample community reports (various categories)</li>
                    <li>• 4 sample alerts (weather, health, infrastructure)</li>
                    <li>• Various severity levels and statuses</li>
                  </ul>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    onClick={handleSeedDatabase}
                    disabled={seedStatus === "loading"}
                    className="px-4 py-2 bg-secondary text-on-secondary rounded-lg font-semibold text-sm hover:brightness-110 disabled:opacity-50"
                  >
                    {seedStatus === "loading" ? "Seeding..." : "Seed Database"}
                  </button>
                  {seedStatus === "success" && (
                    <span className="text-secondary text-sm flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      {seedResult}
                    </span>
                  )}
                  {seedStatus === "error" && (
                    <span className="text-error text-sm">{seedResult}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
              <h2 className="font-semibold text-on-surface text-lg mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-tertiary">link</span>
                Quick Demo Links
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { href: "/", label: "Home", icon: "home" },
                  { href: "/report", label: "Report Issue", icon: "add_circle" },
                  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
                  { href: "/alerts", label: "Alerts", icon: "warning" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex flex-col items-center gap-2 p-4 bg-surface-container rounded-xl hover:bg-surface-container-high transition-all"
                  >
                    <span className="material-symbols-outlined text-primary text-2xl">{link.icon}</span>
                    <span className="text-sm font-medium text-on-surface">{link.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Demo Script */}
            <div className="bg-gradient-to-br from-primary-fixed to-primary-fixed/50 rounded-2xl p-6 border border-primary/20">
              <h2 className="font-semibold text-on-surface text-lg mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">slideshow</span>
                Demo Script
              </h2>
              <div className="space-y-4 text-sm text-on-surface-variant">
                <div className="flex gap-3">
                  <span className="w-6 h-6 bg-primary text-on-primary rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                  <div>
                    <p className="font-semibold text-on-surface">Show the Dashboard</p>
                    <p>Highlight real-time reports on the map, weather alerts, and health risk indicators.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="w-6 h-6 bg-primary text-on-primary rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                  <div>
                    <p className="font-semibold text-on-surface">Submit a Report</p>
                    <p>Use voice input to describe an issue. Show how AI analyzes and categorizes it.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="w-6 h-6 bg-primary text-on-primary rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                  <div>
                    <p className="font-semibold text-on-surface">View Weather Alerts</p>
                    <p>Show predictive analysis with historical data, disease risks, and AI precautions.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <span className="w-6 h-6 bg-primary text-on-primary rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                  <div>
                    <p className="font-semibold text-on-surface">Highlight AI Integration</p>
                    <p>Emphasize that Gemma AI is the central brain powering all analysis and predictions.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Architecture */}
            <div className="bg-inverse-surface text-inverse-on-surface rounded-2xl p-6">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined">schema</span>
                Architecture Overview
              </h2>
              <pre className="text-xs overflow-x-auto">
{`┌─────────────────────────────────────────────────┐
│                  FRONTEND                        │
│  Next.js + React + Tailwind + OpenStreetMap     │
└─────────────────────┬───────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────┐
│                API ROUTES                        │
│  /api/reports  /api/ai/*  /api/alerts           │
└─────────────────────┬───────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼───────┐ ┌───▼───┐ ┌───────▼───────┐
│   GEMMA AI    │ │  DB   │ │  WEATHER API  │
│  (Gemini API) │ │ (PG)  │ │ (Open-Meteo)  │
└───────────────┘ └───────┘ └───────────────┘`}
              </pre>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
