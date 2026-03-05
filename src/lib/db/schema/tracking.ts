import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { applications, collaborations } from "./collaborations";

export const trackingLinks = sqliteTable("tracking_links", {
  id: text("id").primaryKey(),
  applicationId: text("application_id")
    .notNull()
    .unique()
    .references(() => applications.id, { onDelete: "cascade" }),
  collaborationId: text("collaboration_id")
    .notNull()
    .references(() => collaborations.id, { onDelete: "cascade" }),
  kolId: text("kol_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  code: text("code").notNull().unique(),
  targetUrl: text("target_url").notNull(),
  discountCode: text("discount_code"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const trackingClicks = sqliteTable("tracking_clicks", {
  id: text("id").primaryKey(),
  trackingLinkId: text("tracking_link_id")
    .notNull()
    .references(() => trackingLinks.id, { onDelete: "cascade" }),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  referer: text("referer"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type TrackingLink = typeof trackingLinks.$inferSelect;
export type TrackingClick = typeof trackingClicks.$inferSelect;
