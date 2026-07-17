import { pgTable, serial, varchar, text, timestamp, integer } from "drizzle-orm/pg-core";

export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  ticketNumber: varchar("ticket_number", { length: 50 }).notNull().unique(),
  category: varchar("category", { length: 100 }).notNull(),
  description: text("description").notNull(),
  aiSummary: text("ai_summary"),
  severity: varchar("severity", { length: 20 }).notNull().default("medium"),
  status: varchar("status", { length: 50 }).notNull().default("reported"),
  location: varchar("location", { length: 255 }),
  district: varchar("district", { length: 100 }),
  responseEstimate: varchar("response_estimate", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  alertType: varchar("alert_type", { length: 50 }).notNull(),
  severity: varchar("severity", { length: 20 }).notNull(),
  threshold: varchar("threshold", { length: 100 }),
  peakValue: varchar("peak_value", { length: 100 }),
  status: varchar("status", { length: 50 }).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const stats = pgTable("stats", {
  id: serial("id").primaryKey(),
  totalReports: integer("total_reports").notNull().default(0),
  resolvedCount: integer("resolved_count").notNull().default(0),
  activeAlerts: integer("active_alerts").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type NewReport = typeof reports.$inferInsert;
export type Alert = typeof alerts.$inferSelect;
export type NewAlert = typeof alerts.$inferInsert;
