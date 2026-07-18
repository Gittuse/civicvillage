import { NextResponse } from "next/server";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function POST(request: Request) {
  try {
    const { phoneNumber, message } = await request.json();

    if (!phoneNumber || !message) {
      return NextResponse.json(
        { error: "Phone number and message are required" },
        { status: 400 }
      );
    }

    console.log(`[SMS API] Sending SMS to ${phoneNumber} via ADB...`);

    // 1. Open SMS app with pre-filled message and number
    await execAsync(
      `adb shell am start -a android.intent.action.SENDTO -d sms:${phoneNumber} --es sms_body "${message.replace(/"/g, '\\"')}" --ez exit_on_sent true`
    );

    // Wait a brief moment for the app to open
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // 2. Try to press send. In most apps, focus is on text field, 
    // so Tab/Right and Enter might hit the send button.
    // We send a few key events to simulate tapping the send button.
    // Keyevent 22 = DPAD_RIGHT
    // Keyevent 66 = ENTER
    await execAsync(`adb shell input keyevent 22`);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await execAsync(`adb shell input keyevent 66`);
    
    // Also try tap on a common send button coordinate if keyevents fail
    // (This is a fallback and might not hit the exact spot, but usually bottom right)
    // await execAsync(`adb shell input tap 900 2000`);

    console.log(`[SMS API] ADB commands executed successfully.`);

    return NextResponse.json({ success: true, message: "SMS triggered via ADB" });
  } catch (error) {
    console.error("[SMS API] Error executing ADB command:", error);
    return NextResponse.json(
      { error: "Failed to send SMS via ADB", details: String(error) },
      { status: 500 }
    );
  }
}
