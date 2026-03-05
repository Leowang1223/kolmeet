import { sqliteTable, text, integer, unique } from "drizzle-orm/sqlite-core";
import { users } from "./auth";
import { collaborations } from "./collaborations";

export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    collaborationId: text("collaboration_id")
      .notNull()
      .references(() => collaborations.id, { onDelete: "cascade" }),
    reviewerId: text("reviewer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    revieweeId: text("reviewee_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [unique().on(table.collaborationId, table.reviewerId, table.revieweeId)]
);

export type Review = typeof reviews.$inferSelect;
