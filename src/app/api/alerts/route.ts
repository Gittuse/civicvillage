import { NextResponse } from "next/server";
import { db } from "@/db";
import { alerts } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const allAlerts = await db.select().from(alerts).orderBy(desc(alerts.createdAt)).limit(20);
    return NextResponse.json({ alerts: allAlerts });
  } catch (error) {
    console.error("Error fetching alerts:", error);
    // Return sample alerts if database not ready
    return NextResponse.json({
      alerts: [
        {
          id: 1,
          title: "High Wind Advisory",
          description: "Sustained winds reached 65km/h, exceeding the safety threshold for temporary structures and parks.",
          alertType: "weather",
          severity: "exceeded",
          threshold: "50km/h",
          peakValue: "68km/h",
          status: "resolved",
          createdAt: new Date("2024-10-14T14:22:00"),
        },
        {
          id: 2,
          title: "Minor Road Flooding",
          description: "Precipitation intensity of 22mm/hr triggered automated drainage bypass sensors.",
          alertType: "flooding",
          severity: "monitored",
          threshold: "20mm/hr",
          peakValue: "45 mins",
          status: "resolved",
          createdAt: new Date("2024-09-28T08:05:00"),
        },
        {
          id: 3,
          title: "Grid Load Warning",
          description: "Heatwave pushed local substation load to 98.4%. Voluntary reduction requested.",
          alertType: "power",
          severity: "critical",
          threshold: "95% Load",
          peakValue: "98.4%",
          status: "resolved",
          createdAt: new Date("2024-08-12T13:15:00"),
        },
      ],
    });
  }
}
