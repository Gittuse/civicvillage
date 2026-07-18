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
    // Fetch real weather data for normal display
    const weather = await fetchCurrentWeather();

    if (!weather) {
      return NextResponse.json(
        { error: "Failed to fetch weather data" },
        { status: 500 }
      );
    }

    const totalRain = weather.daily.precipitationSum?.reduce((a: number, b: number) => a + b, 0) || 0;

    return NextResponse.json({
      success: true,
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
        threshold: 85.0,
        totalExpectedRainfall: totalRain,
        alertStatus: {
          shouldAlert: false,
          alertLevel: "low",
          reason: "Normal weather conditions",
        },
        commonDiseases: ["Cholera", "Dengue Fever", "Leptospirosis"],
        aiAnalysis: {
          riskLevel: "low",
          waterloggingRisk: false,
          diseases: [],
          precautions: [],
          alertMessage: "",
        },
        smsSent: false
      }
    });
  } catch (error) {
    console.error("Weather API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ============================================================
// 🎛️ POST ROUTE — For triggering the hardcoded demo scenario
// ============================================================
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { totalRainfall, forecast, targetPhone = "9067605917" } = body;

    // ── Historical context ──
    const THRESHOLD = 85.0; // mm — historical danger threshold
    const KNOWN_DISEASES = ["Cholera", "Dengue Fever", "Leptospirosis"];

    console.log("[Weather Alert API] Running Gemma analysis on weather pattern...");
    
    // Gemma 4 analyzes the pattern and produces the alert
    const aiAnalysis = await analyzeWeatherRisk(
      totalRainfall,
      THRESHOLD,
      KNOWN_DISEASES,
      forecast
    );

    let smsSent = false;
    // If Gemma confirms the alert, it DRAFTS the SMS message
    if (aiAnalysis?.shouldAlert) {
      // The SMS text is written by Gemma 4 — not a preset template
      const gemmaMessage = `[CivicVillage AI Alert] ${aiAnalysis.riskLevel?.toUpperCase()}: ${aiAnalysis.alertMessage}`;
      
      // Send to the specific hardcoded phone number requested
      console.log(`[Weather Alert API] Gemma triggered alert. Sending SMS to ${targetPhone}...`);
      smsSent = await sendSMSAlert(gemmaMessage, targetPhone);
    }

    return NextResponse.json({
      success: true,
      analysis: aiAnalysis,
      smsSent,
      targetPhone,
    });
  } catch (error) {
    console.error("Weather API POST Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
