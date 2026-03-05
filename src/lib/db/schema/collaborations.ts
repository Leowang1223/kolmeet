import { sqliteTable, text, integer, real, unique } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { products } from "./products";

export const collaborations = sqliteTable("collaborations", {
  id: text("id").primaryKey(),
  vendorId: text("vendor_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  productId: text("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  collaborationType: text("collaboration_type", {
    enum: ["fixedFee", "commission", "barter"],
  }).notNull(),
  platform: text("platform").notNull(), // JSON array: ["instagram","youtube","tiktok"]
  commissionRate: real("commission_rate").notNull().default(0),
  fixedPayout: real("fixed_payout"),
  budgetTotal: real("budget_total"),
  deliverables: text("deliverables").notNull(), // JSON array
  requirements: text("requirements"),
  maxKols: integer("max_kols").notNull().default(0),
  startDate: integer("start_date", { mode: "timestamp" }).notNull(),
  endDate: integer("end_date", { mode: "timestamp" }).notNull(),
  status: text("status", {
    enum: ["draft", "published", "active", "paused", "completed", "cancelled"],
  })
    .notNull()
    .default("draft"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const applications = sqliteTable(
  "applications",
  {
    id: text("id").primaryKey(),
    collaborationId: text("collaboration_id")
      .notNull()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    kolId: text("kol_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    message: text("message"),
    status: text("status", {
      enum: ["pending", "approved", "rejected", "withdrawn"],
    })
      .notNull()
      .default("pending"),
    reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
    reviewNote: text("review_note"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [unique().on(table.collaborationId, table.kolId)]
);

export type Collaboration = typeof collaborations.$inferSelect;
export type NewCollaboration = typeof collaborations.$inferInsert;
export type Application = typeof applications.$inferSelect;
export type NewApplication = typeof applications.$inferInsert;
