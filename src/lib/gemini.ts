// Gemini AI Integration - Central AI Brain for CivicVillage
// Uses Google's Gemini API (Free tier: 15 RPM, 1M tokens/month)

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || "http://localhost:11434/api/generate";
const MODEL_NAME = process.env.OLLAMA_MODEL || "gemma4:e4b";

export interface AIResponse {
  success: boolean;
  data?: string;
  error?: string;
}

export interface ReportAnalysis {
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  summary: string;
  location: string;
  urgentAction: boolean;
  suggestedDepartment: string;
  estimatedResponseTime: string;
  keywords: string[];
}

export interface WeatherAlert {
  riskLevel: "low" | "moderate" | "high" | "critical";
  waterloggingRisk: boolean;
  diseases: string[];
  precautions: string[];
  alertMessage: string;
  shouldAlert: boolean;
}

// Core Ollama API call
async function callOllama(prompt: string): Promise<AIResponse> {
  try {
    const response = await fetch(OLLAMA_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL_NAME,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();

    return { success: true, data: data.response };
  } catch (error) {
    console.error("Ollama API error:", error);
    return { success: false, error: String(error) };
  }
}

// Analyze a community report using Gemini
export async function analyzeReport(
  description: string,
  category?: string,
  hasImages?: boolean
): Promise<ReportAnalysis> {
  const prompt = `You are an AI assistant for CivicVillage, a community issue reporting system for a local village/municipality.

Analyze this community report and provide a structured analysis.

Report Category (if provided): ${category || "Not specified"}
Has Images Attached: ${hasImages ? "Yes" : "No"}
Report Description: "${description}"

Provide your analysis in the following JSON format ONLY (no other text):
{
  "category": "one of: Potholes, Lighting, Water Leak, Graffiti, Trash Removal, Health Issue, Infrastructure, Public Safety, Sanitation, Other",
  "severity": "one of: low, medium, high, critical",
  "summary": "A concise 1-2 sentence summary of the issue",
  "location": "Extract location from description or say 'Location not specified'",
  "urgentAction": true/false,
  "suggestedDepartment": "Which department should handle this: Public Works, Health Department, Sanitation, Electrical, Water Department, General Administration",
  "estimatedResponseTime": "Estimated time to address: Immediate, 24-48 hours, 3-5 days, 1-2 weeks",
  "keywords": ["array", "of", "relevant", "keywords"]
}`;

  const response = await callOllama(prompt);

  if (!response.success || !response.data) {
    // Return default analysis
    return {
      category: category || "Other",
      severity: "medium",
      summary: description.substring(0, 100),
      location: "Location not specified",
      urgentAction: false,
      suggestedDepartment: "General Administration",
      estimatedResponseTime: "3-5 days",
      keywords: [],
    };
  }

  try {
    // Extract JSON from response
    const jsonMatch = response.data.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    console.error("Failed to parse Ollama response:", e);
  }

  return {
    category: category || "Other",
    severity: "medium",
    summary: description.substring(0, 100),
    location: "Location not specified",
    urgentAction: false,
    suggestedDepartment: "General Administration",
    estimatedResponseTime: "3-5 days",
    keywords: [],
  };
}

// Analyze weather data for waterlogging and disease risk
export async function analyzeWeatherRisk(
  currentRainfall: number,
  historicalThreshold: number,
  historicalDiseases: string[],
  forecastData?: { day: string; rainfall: number }[]
): Promise<WeatherAlert> {
  const prompt = `You are a high-level AI climate reasoning agent (NASA-level pattern recognition) for CivicVillage.
Your task is to analyze weather patterns to predict flash waterlogging and disease risks.

Current Weather & Pattern Data:
- Current/Recent Rainfall: ${currentRainfall} mm
- Hardcoded Warning Threshold: ${historicalThreshold} mm
- Past Waterborne Diseases in this area: ${historicalDiseases.join(", ")}
${forecastData ? `- Upcoming Forecast Timeline: ${JSON.stringify(forecastData)}` : ""}

Instead of a simple threshold check, you must perform deep pattern recognition:
1. Analyze the rate of change and acceleration in the forecast data vs current rainfall.
2. Compare the rainfall accumulation pattern against the hardcoded warning threshold (${historicalThreshold} mm).
3. If the pattern indicates rapid accumulation crossing the threshold, trigger a critical alert.
4. Cross-reference with historical disease patterns to predict likely outbreaks.

Respond in this JSON format ONLY:
{
  "riskLevel": "one of: low, moderate, high, critical",
  "waterloggingRisk": true/false,
  "diseases": ["array of potential diseases if risk exists"],
  "precautions": ["array of precaution measures"],
  "alertMessage": "A clear, concise alert message for residents containing specific pattern reasoning (if needed)",
  "shouldAlert": true/false
}`;

  const response = await callOllama(prompt);

  if (!response.success || !response.data) {
    // Calculate default based on threshold
    const shouldAlert = currentRainfall >= historicalThreshold * 0.8;
    return {
      riskLevel: currentRainfall >= historicalThreshold ? "high" : "low",
      waterloggingRisk: currentRainfall >= historicalThreshold,
      diseases: shouldAlert ? historicalDiseases : [],
      precautions: shouldAlert
        ? ["Avoid stagnant water", "Boil drinking water", "Use mosquito repellent"]
        : [],
      alertMessage: shouldAlert
        ? `Weather Alert: Rainfall (${currentRainfall}mm) is approaching waterlogging threshold (${historicalThreshold}mm). Take precautions.`
        : "",
      shouldAlert,
    };
  }

  try {
    const jsonMatch = response.data.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    console.error("Failed to parse weather analysis:", e);
  }

  return {
    riskLevel: "low",
    waterloggingRisk: false,
    diseases: [],
    precautions: [],
    alertMessage: "",
    shouldAlert: false,
  };
}

// Process voice transcript for report
export async function processVoiceInput(transcript: string): Promise<{
  cleanedText: string;
  extractedInfo: {
    issueType?: string;
    location?: string;
    urgency?: string;
  };
}> {
  const prompt = `You are processing a voice transcript from a citizen reporting an issue to CivicVillage.

Voice Transcript: "${transcript}"

Clean up the transcript and extract key information. Respond in JSON format ONLY:
{
  "cleanedText": "Cleaned and properly punctuated version of the transcript",
  "extractedInfo": {
    "issueType": "Type of issue being reported or null",
    "location": "Location mentioned or null",
    "urgency": "low/medium/high based on tone or null"
  }
}`;

  const response = await callOllama(prompt);

  if (!response.success || !response.data) {
    return {
      cleanedText: transcript,
      extractedInfo: {},
    };
  }

  try {
    const jsonMatch = response.data.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    console.error("Failed to parse voice processing:", e);
  }

  return {
    cleanedText: transcript,
    extractedInfo: {},
  };
}

// Generate AI response for voice call agent
export async function generateCallResponse(
  userMessage: string,
  conversationHistory: string[],
  reportContext?: { category?: string; description?: string }
): Promise<string> {
  const prompt = `You are a helpful voice assistant for CivicVillage, helping citizens report community issues over a phone call.

Previous conversation:
${conversationHistory.slice(-4).join("\n")}

User just said: "${userMessage}"

${reportContext ? `Current report being filed:\nCategory: ${reportContext.category || "Not set"}\nDescription so far: ${reportContext.description || "None"}` : ""}

Respond naturally and helpfully. Keep response under 50 words. Guide the user to:
1. Describe the issue clearly
2. Provide location
3. Mention if it's urgent

If they've provided enough info, confirm the report details.

Your response (conversational, no JSON):`;

  const response = await callOllama(prompt);

  if (!response.success || !response.data) {
    return "I understand. Could you please tell me more about the issue you're reporting and where it's located?";
  }

  return response.data.trim();
}

// Summarize multiple reports for dashboard
export async function summarizeReports(reports: { category: string; description: string; status: string }[]): Promise<string> {
  const prompt = `Summarize these community reports for a village dashboard overview. Be concise (3-4 sentences).

Reports:
${reports.map((r, i) => `${i + 1}. [${r.category}] ${r.description.substring(0, 100)} - Status: ${r.status}`).join("\n")}

Provide a brief summary highlighting key issues and patterns:`;

  const response = await callOllama(prompt);

  if (!response.success || !response.data) {
    return `Currently tracking ${reports.length} reports across various categories. Most common issues are being addressed by respective departments.`;
  }

  return response.data.trim();
}
