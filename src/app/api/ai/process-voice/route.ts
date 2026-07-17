import { NextRequest, NextResponse } from "next/server";
import { processVoiceInput, generateCallResponse } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transcript, mode, conversationHistory, reportContext } = body;

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcript is required" },
        { status: 400 }
      );
    }

    if (mode === "call") {
      // Generate conversational response for voice call
      const response = await generateCallResponse(
        transcript,
        conversationHistory || [],
        reportContext
      );

      return NextResponse.json({
        success: true,
        response,
      });
    } else {
      // Process voice transcript for text input
      const processed = await processVoiceInput(transcript);

      return NextResponse.json({
        success: true,
        ...processed,
      });
    }
  } catch (error) {
    console.error("Voice processing error:", error);
    return NextResponse.json(
      { error: "Failed to process voice input" },
      { status: 500 }
    );
  }
}
