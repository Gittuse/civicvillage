import { NextRequest, NextResponse } from "next/server";
import { analyzeReport } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { description, category, hasImages } = body;

    if (!description) {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      );
    }

    const analysis = await analyzeReport(description, category, hasImages);

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error("Report analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze report" },
      { status: 500 }
    );
  }
}
