import { NextResponse } from "next/server";
import { db } from "@/db";
import { reports, alerts } from "@/db/schema";

const sampleReports = [
  {
    ticketNumber: "CV-2024-0001",
    category: "Potholes",
    description: "Large pothole on Main Street near the elementary school. About 2 feet wide and 6 inches deep. Causing traffic to swerve dangerously.",
    aiSummary: "Critical road hazard near school zone - Main Street pothole requires immediate attention",
    severity: "high",
    status: "in_progress",
    location: "Main Street, near Elementary School",
    district: "Downtown",
    responseEstimate: "24-48 Hours",
  },
  {
    ticketNumber: "CV-2024-0002",
    category: "Water Leak",
    description: "Water main burst at the intersection of 5th and Oak. Flooding the street and nearby properties. Water pressure in the area is low.",
    aiSummary: "Emergency water main burst - 5th & Oak intersection flooding",
    severity: "critical",
    status: "urgent",
    location: "5th Street & Oak Avenue",
    district: "Central District",
    responseEstimate: "Immediate",
  },
  {
    ticketNumber: "CV-2024-0003",
    category: "Lighting",
    description: "Three street lights out on Riverside Drive. Area is very dark at night, making it unsafe for pedestrians.",
    aiSummary: "Multiple street light outages - Riverside Drive safety concern",
    severity: "medium",
    status: "reported",
    location: "Riverside Drive",
    district: "Riverside",
    responseEstimate: "3-5 Days",
  },
  {
    ticketNumber: "CV-2024-0004",
    category: "Health Issue",
    description: "Multiple residents in North End reporting fever and flu-like symptoms. Possible outbreak after recent flooding.",
    aiSummary: "Health Alert: Possible disease outbreak in North End following waterlogging",
    severity: "high",
    status: "investigating",
    location: "North End residential area",
    district: "North End",
    responseEstimate: "24-48 Hours",
  },
  {
    ticketNumber: "CV-2024-0005",
    category: "Trash Removal",
    description: "Illegal dumping site behind the community center. Construction debris and household waste accumulating.",
    aiSummary: "Illegal dumping site - Community Center requires cleanup",
    severity: "medium",
    status: "reported",
    location: "Behind Community Center",
    district: "South Common",
    responseEstimate: "3-5 Days",
  },
  {
    ticketNumber: "CV-2024-0006",
    category: "Graffiti",
    description: "Graffiti spray painted on the walls of the public library. Offensive content that needs removal.",
    aiSummary: "Vandalism at public library - graffiti removal needed",
    severity: "low",
    status: "reported",
    location: "Public Library, West Wing",
    district: "Downtown",
    responseEstimate: "1 Week",
  },
  {
    ticketNumber: "CV-2024-0007",
    category: "Infrastructure",
    description: "Crack in the pedestrian bridge over the canal. Visible structural damage that may worsen.",
    aiSummary: "Structural concern: Pedestrian bridge crack requires inspection",
    severity: "high",
    status: "investigating",
    location: "Canal Pedestrian Bridge",
    district: "Riverside",
    responseEstimate: "48 Hours",
  },
  {
    ticketNumber: "CV-2024-0008",
    category: "Potholes",
    description: "Series of potholes on Industrial Road. Trucks are having difficulty navigating safely.",
    aiSummary: "Road damage on Industrial Road affecting commercial traffic",
    severity: "medium",
    status: "in_progress",
    location: "Industrial Road",
    district: "Industrial Zone",
    responseEstimate: "3-5 Days",
  },
];

const sampleAlerts = [
  {
    title: "Heavy Rainfall Warning",
    description: "Expected rainfall of 280mm over the next 48 hours. Waterlogging risk is HIGH. Citizens advised to avoid low-lying areas.",
    alertType: "weather",
    severity: "high",
    threshold: "245mm",
    peakValue: "280mm expected",
    status: "active",
  },
  {
    title: "Dengue Prevention Alert",
    description: "Following recent waterlogging, dengue cases may rise. Remove stagnant water, use mosquito repellent, wear full sleeves.",
    alertType: "health",
    severity: "moderate",
    threshold: "N/A",
    peakValue: "5 cases reported",
    status: "active",
  },
  {
    title: "Road Closure - 5th Street",
    description: "5th Street between Oak and Elm is closed due to water main repair. Estimated reopening in 24 hours.",
    alertType: "infrastructure",
    severity: "moderate",
    threshold: "N/A",
    peakValue: "N/A",
    status: "active",
  },
  {
    title: "Previous Flooding Event Resolved",
    description: "Last week's flooding in North End has been addressed. Roads reopened and cleanup completed.",
    alertType: "weather",
    severity: "low",
    threshold: "200mm",
    peakValue: "212mm recorded",
    status: "resolved",
  },
];

export async function POST() {
  try {
    // Clear existing data
    await db.delete(reports);
    await db.delete(alerts);

    // Insert sample reports
    for (const report of sampleReports) {
      await db.insert(reports).values(report);
    }

    // Insert sample alerts
    for (const alert of sampleAlerts) {
      await db.insert(alerts).values(alert);
    }

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully",
      data: {
        reports: sampleReports.length,
        alerts: sampleAlerts.length,
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to seed database" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Use POST request to seed the database",
    endpoint: "/api/seed",
  });
}
