"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { historicalData } from "@/lib/weather";

interface WeatherAlert {
  weather: {
    current: {
      temperature: number;
      humidity: number;
      rainfall: number;
      description: string;
    };
    forecast: {
      daily: {
        date: string;
        rainfall: number;
        tempMax: number;
        tempMin: number;
      }[];
    };
  };
  analysis: {
    threshold: number;
    commonDiseases: string[];
    confidence: number;
    totalExpectedRainfall: number;
    alertStatus: {
      shouldAlert: boolean;
      alertLevel: "warning" | "danger" | "critical" | null;
      reason: string;
    };
    aiAnalysis?: {
      riskLevel: string;
      waterloggingRisk: boolean;
      diseases: string[];
      precautions: string[];
      alertMessage: string;
      shouldAlert: boolean;
    };
  };
}

export default function AlertsPage() {
  const [weatherAlert, setWeatherAlert] = useState<WeatherAlert | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchWeatherAlert() {
      try {
        const response = await fetch("/api/ai/weather-alert");
        const data = await response.json();
        if (data.success) {
          setWeatherAlert(data);
        }
      } catch (error) {
        console.error("Failed to fetch weather alert:", error);
      }
      setIsLoading(false);
    }

    fetchWeatherAlert();
  }, []);

  const getAlertBannerClass = (level: string | null) => {
    switch (level) {
      case "critical":
        return "bg-error text-on-error";
      case "danger":
        return "bg-tertiary text-on-tertiary";
      case "warning":
        return "bg-tertiary-fixed text-on-tertiary-fixed";
      default:
        return "bg-secondary-container text-on-secondary-container";
    }
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-4 md:px-10 py-6 space-y-6">
          {/* Alert Banner */}
          <section className="w-full">
            {isLoading ? (
              <div className="bg-surface-container p-6 rounded-xl animate-pulse">
                <div className="h-6 bg-surface-container-high rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-surface-container-high rounded w-2/3"></div>
              </div>
            ) : weatherAlert?.analysis?.alertStatus?.shouldAlert ? (
              <div
                className={`px-6 py-5 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${getAlertBannerClass(
                  weatherAlert.analysis.alertStatus.alertLevel
                )}`}
              >
                <div className="flex items-start gap-4">
                  <span className="material-symbols-outlined text-3xl animate-pulse">warning</span>
                  <div>
                    <h2 className="headline-font text-xl font-bold">
                      {weatherAlert.analysis.alertStatus.alertLevel?.toUpperCase()} ALERT: Waterlogging Risk
                    </h2>
                    <p className="text-sm opacity-90 mt-1">
                      {weatherAlert.analysis.alertStatus.reason}
                    </p>
                    {weatherAlert.analysis.aiAnalysis?.alertMessage && (
                      <p className="mt-2 text-sm font-medium">
                        {weatherAlert.analysis.aiAnalysis.alertMessage}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold uppercase tracking-wider">Risk Level</p>
                  <p className="text-2xl font-bold">{weatherAlert.analysis.aiAnalysis?.riskLevel || "ELEVATED"}</p>
                </div>
              </div>
            ) : (
              <div className="bg-secondary-container text-on-secondary-container px-6 py-5 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span
                    className="material-symbols-outlined text-3xl text-secondary"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <div>
                    <h2 className="headline-font text-xl font-bold">No Active Alerts</h2>
                    <p className="text-sm opacity-90">
                      Weather conditions are within safe parameters. Continue monitoring.
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold uppercase tracking-wider">Status</p>
                  <p className="text-lg font-bold">Normal</p>
                </div>
              </div>
            )}
          </section>

          {/* Weather Data Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Current Weather */}
            <div className="bg-gradient-to-br from-primary to-primary-container rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Current Weather</h3>
                <span className="material-symbols-outlined">wb_sunny</span>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-12 bg-white/20 rounded animate-pulse"></div>
                  <div className="h-4 bg-white/20 rounded w-2/3 animate-pulse"></div>
                </div>
              ) : weatherAlert ? (
                <>
                  <p className="text-5xl font-bold mb-2">
                    {weatherAlert.weather.current.temperature}°C
                  </p>
                  <p className="text-lg opacity-90">{weatherAlert.weather.current.description}</p>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-xs opacity-70">Humidity</p>
                      <p className="text-xl font-bold">{weatherAlert.weather.current.humidity}%</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                      <p className="text-xs opacity-70">Rainfall</p>
                      <p className="text-xl font-bold">{weatherAlert.weather.current.rainfall}mm</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm opacity-80">Weather data unavailable</p>
              )}
            </div>

            {/* Rainfall Analysis */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-primary">water_drop</span>
                <h3 className="font-semibold text-on-surface">Rainfall Analysis</h3>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-8 bg-surface-container rounded animate-pulse"></div>
                  <div className="h-4 bg-surface-container rounded animate-pulse"></div>
                </div>
              ) : weatherAlert ? (
                <>
                  <div className="mb-4">
                    <p className="text-xs text-on-surface-variant mb-1">Expected 24h Rainfall</p>
                    <p className="text-3xl font-bold text-on-surface">
                      {weatherAlert.analysis.totalExpectedRainfall}mm
                    </p>
                  </div>
                  <div className="mb-4">
                    <p className="text-xs text-on-surface-variant mb-1">Waterlogging Threshold</p>
                    <p className="text-xl font-bold text-error">{weatherAlert.analysis.threshold}mm</p>
                  </div>
                  {/* Progress Bar */}
                  <div className="relative">
                    <div className="h-4 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          weatherAlert.analysis.totalExpectedRainfall >= weatherAlert.analysis.threshold
                            ? "bg-error"
                            : weatherAlert.analysis.totalExpectedRainfall >= weatherAlert.analysis.threshold * 0.8
                            ? "bg-tertiary"
                            : "bg-secondary"
                        }`}
                        style={{
                          width: `${Math.min(
                            100,
                            (weatherAlert.analysis.totalExpectedRainfall / weatherAlert.analysis.threshold) * 100
                          )}%`,
                        }}
                      ></div>
                    </div>
                    <div
                      className="absolute top-0 w-0.5 h-full bg-error"
                      style={{ left: "100%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-2">
                    {Math.round((weatherAlert.analysis.totalExpectedRainfall / weatherAlert.analysis.threshold) * 100)}%
                    of threshold
                  </p>
                </>
              ) : (
                <p className="text-sm text-on-surface-variant">Data unavailable</p>
              )}
            </div>

            {/* AI Health Risk */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-error">health_and_safety</span>
                <h3 className="font-semibold text-on-surface">AI Health Risk Analysis</h3>
              </div>
              {isLoading ? (
                <div className="space-y-3">
                  <div className="h-6 bg-surface-container rounded animate-pulse"></div>
                  <div className="h-4 bg-surface-container rounded animate-pulse"></div>
                </div>
              ) : weatherAlert?.analysis?.commonDiseases && weatherAlert.analysis.commonDiseases.length > 0 ? (
                <>
                  <p className="text-xs text-on-surface-variant mb-3">
                    Based on historical waterlogging events, these diseases may occur:
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {weatherAlert.analysis.commonDiseases.map((disease, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-error-container text-on-error-container rounded-full text-sm font-medium"
                      >
                        {disease}
                      </span>
                    ))}
                  </div>
                  <div className="bg-surface-container-low rounded-lg p-3">
                    <p className="text-xs text-on-surface-variant">
                      Confidence: {Math.round(weatherAlert.analysis.confidence * 100)}% based on{" "}
                      {historicalData.length} historical records
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3 text-secondary">
                  <span className="material-symbols-outlined">verified</span>
                  <p className="text-sm">No elevated health risks at this time</p>
                </div>
              )}
            </div>
          </section>

          {/* 7-Day Forecast */}
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
            <h3 className="font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">calendar_month</span>
              7-Day Rainfall Forecast
            </h3>
            {isLoading ? (
              <div className="grid grid-cols-7 gap-4">
                {[...Array(7)].map((_, i) => (
                  <div key={i} className="h-32 bg-surface-container rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : weatherAlert?.weather?.forecast?.daily ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                {weatherAlert.weather.forecast.daily.map((day, i) => {
                  const date = new Date(day.date);
                  const isHighRisk = day.rainfall > weatherAlert.analysis.threshold * 0.5;
                  return (
                    <div
                      key={i}
                      className={`p-4 rounded-xl text-center transition-all ${
                        isHighRisk ? "bg-error-container" : "bg-surface-container"
                      }`}
                    >
                      <p className="text-xs font-semibold text-on-surface-variant mb-2">
                        {date.toLocaleDateString("en-US", { weekday: "short" })}
                      </p>
                      <div
                        className={`text-2xl font-bold mb-1 ${
                          isHighRisk ? "text-error" : "text-primary"
                        }`}
                      >
                        {day.rainfall.toFixed(0)}
                        <span className="text-xs">mm</span>
                      </div>
                      <p className="text-xs text-on-surface-variant">
                        {day.tempMax.toFixed(0)}° / {day.tempMin.toFixed(0)}°
                      </p>
                      {isHighRisk && (
                        <span className="material-symbols-outlined text-error text-sm mt-1">
                          warning
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-on-surface-variant">Forecast data unavailable</p>
            )}
          </section>

          {/* AI Precautions */}
          {weatherAlert?.analysis?.aiAnalysis?.precautions && weatherAlert.analysis.aiAnalysis.precautions.length > 0 && (
            <section className="bg-gradient-to-r from-tertiary-fixed/30 to-tertiary-fixed/10 rounded-2xl p-6 border border-tertiary/20">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-tertiary">tips_and_updates</span>
                <h3 className="font-semibold text-on-surface">AI-Recommended Precautions</h3>
                <span className="px-2 py-0.5 bg-primary text-on-primary text-xs rounded-full ml-2">
                  Gemma AI
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {weatherAlert.analysis.aiAnalysis.precautions.map((precaution, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/50 rounded-lg p-4">
                    <span className="material-symbols-outlined text-tertiary">check_circle</span>
                    <p className="text-sm text-on-surface">{precaution}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Historical Data */}
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-outline-variant">
            <h3 className="font-semibold text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">history</span>
              Historical Waterlogging Data (5 Years)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-outline-variant">
                    <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Year</th>
                    <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Month</th>
                    <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Rainfall</th>
                    <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Waterlogging</th>
                    <th className="text-left py-3 px-4 font-semibold text-on-surface-variant">Diseases Reported</th>
                  </tr>
                </thead>
                <tbody>
                  {historicalData.map((record, i) => (
                    <tr key={i} className="border-b border-outline-variant/50 hover:bg-surface-container-low">
                      <td className="py-3 px-4">{record.year}</td>
                      <td className="py-3 px-4">{record.month}</td>
                      <td className="py-3 px-4 font-semibold">{record.rainfall}mm</td>
                      <td className="py-3 px-4">
                        {record.waterloggingOccurred ? (
                          <span className="px-2 py-0.5 bg-error-container text-on-error-container rounded text-xs">
                            Yes
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-secondary-container text-on-secondary-container rounded text-xs">
                            No
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {record.diseasesReported.length > 0
                            ? record.diseasesReported.map((d, j) => (
                                <span key={j} className="text-xs text-on-surface-variant">
                                  {d}
                                  {j < record.diseasesReported.length - 1 && ","}
                                </span>
                              ))
                            : "-"}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
