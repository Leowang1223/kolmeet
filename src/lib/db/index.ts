import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";
import fs from "fs";
import * as auth from "./schema/auth";
import * as products from "./schema/products";
import * as collaborations from "./schema/collaborations";
import * as tracking from "./schema/tracking";
import * as sales from "./schema/sales";
import * as settlements from "./schema/settlements";
import * as reviews from "./schema/reviews";

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, "kolmeet.db");
const sqlite = new Database(dbPath);

sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, {
  schema: {
    ...auth,
    ...products,
    ...collaborations,
    ...tracking,
    ...sales,
    ...settlements,
    ...reviews,
  },
});

export type DB = typeof db;
