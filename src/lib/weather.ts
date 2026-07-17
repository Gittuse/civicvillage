// Weather API Integration for Predictive Alerts
// Using Open-Meteo (completely free, no API key needed)

export interface WeatherData {
  current: {
    temperature: number;
    humidity: number;
    rainfall: number;
    weatherCode: number;
    windSpeed: number;
  };
  hourly: {
    time: string[];
    precipitation: number[];
    temperature: number[];
  };
  daily: {
    time: string[];
    precipitationSum: number[];
    temperatureMax: number[];
    temperatureMin: number[];
  };
}

export interface HistoricalRainfallData {
  year: number;
  month: string;
  rainfall: number;
  waterloggingOccurred: boolean;
  diseasesReported: string[];
}

// Sample historical data for demo (replace with real database)
export const historicalData: HistoricalRainfallData[] = [
  { year: 2019, month: "June", rainfall: 245, waterloggingOccurred: true, diseasesReported: ["Dengue", "Malaria"] },
  { year: 2019, month: "July", rainfall: 312, waterloggingOccurred: true, diseasesReported: ["Dengue", "Cholera", "Typhoid"] },
  { year: 2020, month: "June", rainfall: 198, waterloggingOccurred: false, diseasesReported: [] },
  { year: 2020, month: "July", rainfall: 287, waterloggingOccurred: true, diseasesReported: ["Leptospirosis", "Dengue"] },
  { year: 2021, month: "June", rainfall: 267, waterloggingOccurred: true, diseasesReported: ["Malaria", "Gastroenteritis"] },
  { year: 2021, month: "July", rainfall: 334, waterloggingOccurred: true, diseasesReported: ["Dengue", "Cholera", "Typhoid", "Leptospirosis"] },
  { year: 2022, month: "June", rainfall: 189, waterloggingOccurred: false, diseasesReported: [] },
  { year: 2022, month: "July", rainfall: 256, waterloggingOccurred: true, diseasesReported: ["Dengue"] },
  { year: 2023, month: "June", rainfall: 278, waterloggingOccurred: true, diseasesReported: ["Dengue", "Malaria", "Gastroenteritis"] },
  { year: 2023, month: "July", rainfall: 298, waterloggingOccurred: true, diseasesReported: ["Cholera", "Typhoid", "Dengue"] },
];

// Calculate waterlogging threshold from historical data
export function calculateWaterloggingThreshold(): {
  threshold: number;
  commonDiseases: string[];
  confidence: number;
} {
  const waterloggingEvents = historicalData.filter((d) => d.waterloggingOccurred);
  
  if (waterloggingEvents.length === 0) {
    return { threshold: 250, commonDiseases: [], confidence: 0.5 };
  }

  // Calculate average rainfall when waterlogging occurred
  const avgRainfall = waterloggingEvents.reduce((sum, d) => sum + d.rainfall, 0) / waterloggingEvents.length;
  
  // Find minimum rainfall that caused waterlogging (more conservative threshold)
  const minWaterloggingRainfall = Math.min(...waterloggingEvents.map((d) => d.rainfall));
  
  // Threshold is slightly below the minimum (safety margin)
  const threshold = Math.floor(minWaterloggingRainfall * 0.9);

  // Get most common diseases
  const diseaseCount: Record<string, number> = {};
  waterloggingEvents.forEach((event) => {
    event.diseasesReported.forEach((disease) => {
      diseaseCount[disease] = (diseaseCount[disease] || 0) + 1;
    });
  });

  const commonDiseases = Object.entries(diseaseCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([disease]) => disease);

  return {
    threshold,
    commonDiseases,
    confidence: waterloggingEvents.length / historicalData.length,
  };
}

// Fetch current weather from Open-Meteo (FREE, no API key)
export async function fetchCurrentWeather(
  latitude: number = 10.8505, // Default: Kerala, India
  longitude: number = 76.2711
): Promise<WeatherData | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=precipitation,temperature_2m&daily=precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;

    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      current: {
        temperature: data.current?.temperature_2m || 0,
        humidity: data.current?.relative_humidity_2m || 0,
        rainfall: data.current?.precipitation || 0,
        weatherCode: data.current?.weather_code || 0,
        windSpeed: data.current?.wind_speed_10m || 0,
      },
      hourly: {
        time: data.hourly?.time || [],
        precipitation: data.hourly?.precipitation || [],
        temperature: data.hourly?.temperature_2m || [],
      },
      daily: {
        time: data.daily?.time || [],
        precipitationSum: data.daily?.precipitation_sum || [],
        temperatureMax: data.daily?.temperature_2m_max || [],
        temperatureMin: data.daily?.temperature_2m_min || [],
      },
    };
  } catch (error) {
    console.error("Weather fetch error:", error);
    return null;
  }
}

// Calculate cumulative rainfall for current month
export function calculateMonthlyRainfall(hourlyData: { time: string[]; precipitation: number[] }): number {
  const now = new Date();
  const currentMonth = now.getMonth();
  
  let total = 0;
  hourlyData.time.forEach((time, index) => {
    const date = new Date(time);
    if (date.getMonth() === currentMonth) {
      total += hourlyData.precipitation[index] || 0;
    }
  });

  return total;
}

// Get weather code description
export function getWeatherDescription(code: number): string {
  const weatherCodes: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

  return weatherCodes[code] || "Unknown";
}

// Check if alert should be triggered
export function shouldTriggerAlert(
  currentRainfall: number,
  forecastRainfall: number[],
  threshold: number
): {
  shouldAlert: boolean;
  alertLevel: "warning" | "danger" | "critical" | null;
  reason: string;
} {
  // Calculate total expected rainfall
  const totalExpected = currentRainfall + forecastRainfall.slice(0, 24).reduce((a, b) => a + b, 0);

  if (totalExpected >= threshold * 1.2) {
    return {
      shouldAlert: true,
      alertLevel: "critical",
      reason: `Expected rainfall (${totalExpected.toFixed(1)}mm) significantly exceeds waterlogging threshold (${threshold}mm)`,
    };
  }

  if (totalExpected >= threshold) {
    return {
      shouldAlert: true,
      alertLevel: "danger",
      reason: `Expected rainfall (${totalExpected.toFixed(1)}mm) exceeds waterlogging threshold (${threshold}mm)`,
    };
  }

  if (totalExpected >= threshold * 0.8) {
    return {
      shouldAlert: true,
      alertLevel: "warning",
      reason: `Expected rainfall (${totalExpected.toFixed(1)}mm) approaching waterlogging threshold (${threshold}mm)`,
    };
  }

  return {
    shouldAlert: false,
    alertLevel: null,
    reason: "Rainfall within safe limits",
  };
}
