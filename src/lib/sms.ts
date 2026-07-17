// Admin phone number from environment variables
const adminPhoneNumber = process.env.ADMIN_PHONE_NUMBER || "+919876543210";
const gatewayUrl = process.env.SMS_GATEWAY_URL || "http://100.77.154.147:8080/send-sms";
const apiKey = process.env.SMS_GATEWAY_API_KEY || "YOUR_APP_API_KEY";

// In-memory rate limiting to prevent SMS spam during hackathon testing
let lastAlertSentTime = 0;
const COOLDOWN_PERIOD_MS = 10 * 60 * 1000; // 10 minutes

export async function sendSMSAlert(message: string): Promise<boolean> {
  const now = Date.now();
  if (now - lastAlertSentTime < COOLDOWN_PERIOD_MS) {
    console.log("SMS Alert skipped: Cooldown active.");
    return false;
  }

  const payload = {
    api_key: apiKey,
    to: adminPhoneNumber,
    message: message,
  };

  try {
    const response = await fetch(gatewayUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      // Prevent fetch from hanging indefinitely (5 seconds timeout simulation)
      signal: AbortSignal.timeout(5000), 
    });

    if (response.ok) {
      const data = await response.json();
      console.log("SMS Status:", data);
      lastAlertSentTime = now;
      return true;
    } else {
      console.error(`Failed to dispatch SMS via Gateway: Status ${response.status} ${response.statusText}`);
      return false;
    }
  } catch (error) {
    console.error("Failed to dispatch SMS via Gateway:", error);
    return false;
  }
}
