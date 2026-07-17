import { NextResponse } from "next/server";
import { analyzeWeatherRisk } from "@/lib/gemini";
import {
  fetchCurrentWeather,
  calculateWaterloggingThreshold,
  shouldTriggerAlert,
  getWeatherDescription,
} from "@/lib/weather";
import { sendSMSAlert } from "@/lib/sms";

export async function GET() {
  try {
    // Fetch current weather data
    const weather = await fetchCurrentWeather();

    if (!weather) {
      return NextResponse.json(
        { error: "Failed to fetch weather data" },
        { status: 500 }
      );
    }

    // Calculate threshold from historical data
    const { threshold, commonDiseases, confidence } = calculateWaterloggingThreshold();

    // Calculate cumulative rainfall (current + forecast for next 24h)
    const next24hRainfall = weather.hourly.precipitation.slice(0, 24);
    const totalExpectedRainfall =
      weather.current.rainfall + next24hRainfall.reduce((a, b) => a + b, 0);

    // Check if alert should be triggered
    const alertStatus = shouldTriggerAlert(
      weather.current.rainfall,
      weather.hourly.precipitation,
      threshold
    );

    // Get AI analysis if alert is warranted
    let aiAnalysis = null;
    if (alertStatus.shouldAlert) {
      aiAnalysis = await analyzeWeatherRisk(
        totalExpectedRainfall,
        threshold,
        commonDiseases,
        weather.daily.time.map((time, i) => ({
          day: new Date(time).toLocaleDateString("en-US", { weekday: "short" }),
          rainfall: weather.daily.precipitationSum[i],
        }))
      );

      // Send SMS alert based on AI analysis
      if (aiAnalysis?.shouldAlert) {
        const smsMessage = `[CivicVillage Alert] ${aiAnalysis.riskLevel.toUpperCase()} RISK: ${aiAnalysis.alertMessage}`;
        await sendSMSAlert(smsMessage);
      }
    }

    return NextResponse.json({
      success: true,
      weather: {
        current: {
          ...weather.current,
          description: getWeatherDescription(weather.current.weatherCode),
        },
        forecast: {
          daily: weather.daily.time.map((time, i) => ({
            date: time,
            rainfall: weather.daily.precipitationSum[i],
            tempMax: weather.daily.temperatureMax[i],
            tempMin: weather.daily.temperatureMin[i],
          })),
        },
      },
      analysis: {
        threshold,
        commonDiseases,
        confidence,
        totalExpectedRainfall: Math.round(totalExpectedRainfall * 10) / 10,
        alertStatus,
        aiAnalysis,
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
