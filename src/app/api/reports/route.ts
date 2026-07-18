import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = 'force-dynamic';

const DATA_FILE = path.join(process.cwd(), "reports.json");

// Helper to read data
function getReports() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading JSON db:", error);
  }
  return [];
}

// Helper to write data
function saveReports(reports: any[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(reports, null, 2));
  } catch (error) {
    console.error("Error writing JSON db:", error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "50");

    let filtered = getReports().sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (category && category !== "All Categories") {
      filtered = filtered.filter((r: any) => r.category === category);
    }
    if (status && status !== "All Statuses") {
      filtered = filtered.filter((r: any) => r.status.toLowerCase() === status.toLowerCase());
    }

    filtered = filtered.slice(0, limit);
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

    const ticketNumber = `CV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const reports = getReports();

    const newReport = {
      id: Date.now(),
      ticketNumber,
      category,
      description,
      aiSummary: aiSummary || null,
      severity: severity || "medium",
      status: "reported",
      location: location || null,
      district: district || null,
      responseEstimate: severity === "high" || severity === "critical" ? "24-48 Hours" : "3-5 Days",
      createdAt: new Date().toISOString()
    };

    reports.push(newReport);
    saveReports(reports);

    // Trigger SMS if critical or high severity
    if (severity === "critical" || severity === "high") {
      try {
        const smsMessage = `CivicVillage Alert: ${severity.toUpperCase()} issue reported. Ticket: ${ticketNumber}. Desc: ${aiSummary || category}. Loc: ${location || 'Unknown'}`;
        
        // Ensure this doesn't block the response
        fetch("http://localhost:3000/api/sms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phoneNumber: "911", // Replace with actual health authority number
            message: smsMessage
          })
        }).catch(e => console.error("SMS trigger failed:", e));
      } catch (err) {
        console.error("SMS setup failed:", err);
      }
    }

    return NextResponse.json({ report: newReport, ticketNumber });
  } catch (error) {
    console.error("Error creating report:", error);
    return NextResponse.json({ error: "Failed to create report" }, { status: 500 });
  }
}
