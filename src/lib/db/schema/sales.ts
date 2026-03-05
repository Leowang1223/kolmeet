import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { collaborations } from "./collaborations";
import { trackingLinks } from "./tracking";

export const salesReports = sqliteTable("sales_reports", {
  id: text("id").primaryKey(),
  collaborationId: text("collaboration_id")
    .notNull()
    .references(() => collaborations.id, { onDelete: "cascade" }),
  vendorId: text("vendor_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reportPeriodStart: integer("report_period_start", {
    mode: "timestamp",
  }).notNull(),
  reportPeriodEnd: integer("report_period_end", {
    mode: "timestamp",
  }).notNull(),
  totalSalesAmount: real("total_sales_amount").notNull(),
  status: text("status", {
    enum: ["submitted", "under_review", "verified", "disputed", "rejected"],
  })
    .notNull()
    .default("submitted"),
  adminNote: text("admin_note"),
  reconciledAt: integer("reconciled_at", { mode: "timestamp" }),
  reconciledBy: text("reconciled_by").references(() => users.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const salesLineItems = sqliteTable("sales_line_items", {
  id: text("id").primaryKey(),
  salesReportId: text("sales_report_id")
    .notNull()
    .references(() => salesReports.id, { onDelete: "cascade" }),
  trackingLinkId: text("tracking_link_id")
    .notNull()
    .references(() => trackingLinks.id),
  kolId: text("kol_id")
    .notNull()
    .references(() => users.id),
  orderCount: integer("order_count").notNull(),
  salesAmount: real("sales_amount").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type SalesReport = typeof salesReports.$inferSelect;
export type SalesLineItem = typeof salesLineItems.$inferSelect;
