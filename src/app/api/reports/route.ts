import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "50");

    let query = db.select().from(reports).orderBy(desc(reports.createdAt)).limit(limit);

    const allReports = await query;

    // Filter in memory if params provided (for simplicity)
    let filtered = allReports;
    if (category && category !== "All Categories") {
      filtered = filtered.filter((r) => r.category === category);
    }
    if (status && status !== "All Statuses") {
      filtered = filtered.filter((r) => r.status.toLowerCase() === status.toLowerCase());
    }

    return NextResponse.json({ reports: filtered });
  } catch (error) {
    console.error("Error fetching reports:", error);
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, description, aiSummary, severity, location, district } = body;

    // Generate ticket number
    const ticketNumber = `CV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const [newReport] = await db
      .insert(reports)
      .values({
        ticketNumber,
        category,
        description,
        aiSummary: aiSummary || null,
        severity: severity || "medium",
        status: "reported",
        location: location || null,
        district: district || null,
        responseEstimate: severity === "high" ? "24-48 Hours" : "3-5 Days",
      })
      .returning();

    return NextResponse.json({ report: newReport, ticketNumber });
  } catch (error) {
    console.error("Error creating report:", error);
    return NextResponse.json({ error: "Failed to create report" }, { status: 500 });
  }
}
