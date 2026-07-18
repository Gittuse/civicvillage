import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

// The phone number that receives emergency alerts
const ADMIN_PHONE = process.env.ADMIN_PHONE_NUMBER || "8281282612";

// Rate limiting
let lastAlertSentTime = 0;
const COOLDOWN_MS = 60 * 1000; // 1 min cooldown for demo

/**
 * Send SMS via ADB — uses the USB-connected Android phone as a gateway.
 * 
 * The message is DRAFTED BY GEMMA 4 (AI-generated content), not preset.
 * 
 * Method: `am start` intent — opens SMS app on the phone with the
 * AI-drafted message pre-filled. The phone then sends automatically
 * or with a single tap (depends on Android version/SMS app).
 */
export async function sendSMSAlert(message: string, phone: string = "9567605917"): Promise<boolean> {
  const now = Date.now();
  if (now - lastAlertSentTime < COOLDOWN_MS) {
    console.log("[SMS] Cooldown active, skipping.");
    return false;
  }

  // Sanitize for shell — replace dangerous chars, keep message readable
  const cleanMsg = message
    .replace(/['"\\`$!]/g, "")    // remove shell-special chars
    .replace(/\n/g, " ")          // flatten newlines
    .replace(/\s+/g, " ")         // collapse whitespace
    .trim()
    .substring(0, 160);           // SMS character limit

  console.log(`[SMS] ── Gemma-drafted alert ──`);
  console.log(`[SMS] To: ${phone}`);
  console.log(`[SMS] Message: ${cleanMsg}`);

  try {
    // Method: Android Intent — opens SMS app with message pre-filled and sends
    const cmd = `adb shell "am start -a android.intent.action.SENDTO -d smsto:${phone} --es sms_body '${cleanMsg}' --ez exit_on_sent true"`;
    
    const { stdout, stderr } = await execAsync(cmd, { timeout: 10000 });
    console.log(`[SMS] Intent launched: ${stdout.trim()}`);
    
    if (stderr) {
      console.warn("[SMS] Warning:", stderr);
    }

    // Also try to auto-tap the send button via input keyevent after a delay
    // This simulates pressing the send button automatically
    setTimeout(async () => {
      try {
        // Tab to Send button and press Enter (best-effort automation)
        await execAsync("adb shell input keyevent 66", { timeout: 5000 });
        console.log("[SMS] Auto-send keyevent dispatched");
      } catch {
        console.log("[SMS] Auto-send keyevent skipped (manual send needed)");
      }
    }, 2000);

    lastAlertSentTime = now;
    return true;
  } catch (error) {
    console.error("[SMS] Failed to send via ADB:", error);
    return false;
  }
}
