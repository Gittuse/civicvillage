import { NextResponse } from "next/server";
import { analyzeWeatherRisk } from "@/lib/gemini";
import {
  fetchCurrentWeather,
  getWeatherDescription,
} from "@/lib/weather";
import { sendSMSAlert } from "@/lib/sms";

// ============================================================
// 🎛️ DEMO TOGGLE — Change this to "trigger" to activate alert
// ============================================================
const DEMO_MODE: "calm" | "trigger" = "trigger";

export async function GET() {
  try {
    // Fetch real weather data for display
    const weather = await fetchCurrentWeather();

    if (!weather) {
      return NextResponse.json(
        { error: "Failed to fetch weather data" },
        { status: 500 }
      );
    }

    // ── Hardcoded scenario values for demo ──
    const THRESHOLD = 85.0; // mm — historical danger threshold
    const KNOWN_DISEASES = ["Cholera", "Dengue Fever", "Leptospirosis"];

    let totalRainfall: number;
    let forecast: { day: string; rainfall: number }[];
    let alertStatus: { shouldAlert: boolean; alertLevel: string; reason: string };

    if (DEMO_MODE === "trigger") {
      // 🚨 DANGER: Exponential rainfall pattern crossing threshold
      totalRainfall = 180.5;
      forecast = [
        { day: "Mon", rainfall: 20.0 },
        { day: "Tue", rainfall: 50.5 },
        { day: "Wed", rainfall: 110.0 }, // exponential acceleration
      ];
      alertStatus = {
        shouldAlert: true,
        alertLevel: "critical",
        reason: "Exponential rainfall acceleration detected — crossing 85mm threshold",
      };
    } else {
      // 😌 CALM: Normal safe weather
      totalRainfall = 12.5;
      forecast = [
        { day: "Mon", rainfall: 2.0 },
        { day: "Tue", rainfall: 5.5 },
        { day: "Wed", rainfall: 5.0 },
      ];
      alertStatus = {
        shouldAlert: false,
        alertLevel: "low",
        reason: "Normal weather pattern",
      };
    }

    // ── Gemma 4 analysis (only when alert triggers) ──
    let aiAnalysis = null;
    let smsSent = false;

    if (alertStatus.shouldAlert) {
      // Gemma 4 analyzes the pattern and produces the alert
      aiAnalysis = await analyzeWeatherRisk(
        totalRainfall,
        THRESHOLD,
        KNOWN_DISEASES,
        forecast
      );

      // If Gemma confirms the alert, it DRAFTS the SMS message
      if (aiAnalysis?.shouldAlert) {
        // The SMS text is written by Gemma 4 — not a preset template
        // aiAnalysis.alertMessage contains the AI-drafted alert
        const gemmaMessage = `[CivicVillage AI Alert] ${aiAnalysis.riskLevel.toUpperCase()}: ${aiAnalysis.alertMessage}`;
        smsSent = await sendSMSAlert(gemmaMessage);
      }
    }

    return NextResponse.json({
      success: true,
      demoMode: DEMO_MODE,
      weather: {
        current: {
          ...weather.current,
          description: getWeatherDescription(weather.current.weatherCode),
        },
        forecast: {
          daily: weather.daily.time.map((time: string, i: number) => ({
            date: time,
            rainfall: weather.daily.precipitationSum[i],
            tempMax: weather.daily.temperatureMax[i],
            tempMin: weather.daily.temperatureMin[i],
          })),
        },
      },
      analysis: {
        threshold: THRESHOLD,
        commonDiseases: KNOWN_DISEASES,
        confidence: "High (Gemma 4 Pattern Recognition)",
        totalExpectedRainfall: totalRainfall,
        alertStatus,
        aiAnalysis,
        smsSent,
      },
    });
  } catch (error) {
    console.error("Weather alert error:", error);
    return NextResponse.json(
      { error: "Failed to process weather alert" },
      { status: 500 }
    );
  }
}
