import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { collaborations } from "./collaborations";
import { salesReports } from "./sales";

export const settlements = sqliteTable("settlements", {
  id: text("id").primaryKey(),
  salesReportId: text("sales_report_id").references(() => salesReports.id),
  collaborationId: text("collaboration_id")
    .notNull()
    .references(() => collaborations.id),
  kolId: text("kol_id")
    .notNull()
    .references(() => users.id),
  totalSalesAmount: real("total_sales_amount").notNull(),
  commissionRate: real("commission_rate").notNull(),
  grossCommission: real("gross_commission").notNull(),
  platformFee: real("platform_fee").notNull(),
  netKolPayout: real("net_kol_payout").notNull(),
  status: text("status", {
    enum: ["pending", "processing", "paid", "failed"],
  })
    .notNull()
    .default("pending"),
  ecpayTradeNo: text("ecpay_trade_no"),
  ecpayResponse: text("ecpay_response"),
  paidAt: integer("paid_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type Settlement = typeof settlements.$inferSelect;
