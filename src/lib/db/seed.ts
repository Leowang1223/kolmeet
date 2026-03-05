import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { hash } from "bcryptjs";
import { nanoid } from "nanoid";
import path from "path";
import fs from "fs";
import * as schema from "./schema";

async function seed() {
  const dbDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = path.join(dbDir, "kolmeet.db");
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });

  console.log("Seeding database...");

  const password = await hash("password123", 12);

  // Admin
  const adminId = nanoid();
  await db.insert(schema.users).values({
    id: adminId,
    name: "系統管理員",
    email: "admin@kolmeet.com",
    hashedPassword: password,
    role: "admin",
  });
  console.log("Created admin: admin@kolmeet.com");

  // Vendors
  const vendor1Id = nanoid();
  await db.insert(schema.users).values({
    id: vendor1Id,
    name: "王小明",
    email: "vendor1@test.com",
    hashedPassword: password,
    role: "vendor",
    companyName: "Lumix Tech",
    taxId: "12345678",
    phone: "0912345678",
  });

  const vendor2Id = nanoid();
  await db.insert(schema.users).values({
    id: vendor2Id,
    name: "李美美",
    email: "vendor2@test.com",
    hashedPassword: password,
    role: "vendor",
    companyName: "Aura Beauty",
    phone: "0923456789",
  });
  console.log("Created vendors: vendor1@test.com, vendor2@test.com");

  // KOLs
  const kol1Id = nanoid();
  await db.insert(schema.users).values({
    id: kol1Id,
    name: "張大人",
    email: "kol1@test.com",
    hashedPassword: password,
    role: "kol",
    bio: "科技 3C 開箱達人，YouTube 訂閱 50K",
    socialLinks: JSON.stringify({
      youtube: "https://youtube.com/@test1",
      instagram: "https://instagram.com/test1",
    }),
  });

  const kol2Id = nanoid();
  await db.insert(schema.users).values({
    id: kol2Id,
    name: "陳小花",
    email: "kol2@test.com",
    hashedPassword: password,
    role: "kol",
    bio: "美妝保養 Blogger，Instagram 追蹤 30K",
    socialLinks: JSON.stringify({
      instagram: "https://instagram.com/test2",
      tiktok: "https://tiktok.com/@test2",
    }),
  });
  console.log("Created KOLs: kol1@test.com, kol2@test.com");

  // Products
  const product1Id = nanoid();
  await db.insert(schema.products).values({
    id: product1Id,
    vendorId: vendor1Id,
    name: "NeoWatch Pro Series",
    description: "最新智慧手錶，支援心率監測與運動追蹤。搭載 AMOLED 螢幕，續航力達 14 天，支援 100+ 運動模式。防水等級 5ATM。",
    category: "3C科技",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
    price: 8500,
    url: "https://example.com/neowatch",
    sku: "NW-PRO-001",
    specs: "螢幕：1.43 吋 AMOLED\n續航：14 天\n防水：5ATM\n重量：52g\n顏色：黑色、銀色",
    stock: 150,
  });

  const product2Id = nanoid();
  await db.insert(schema.products).values({
    id: product2Id,
    vendorId: vendor2Id,
    name: "HydraGlow 精華液",
    description: "高效保濕精華液，適合各種膚質。含玻尿酸與維他命 B5 成分，深層保濕鎖水，改善乾燥與暗沉。",
    category: "美妝保養",
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400",
    price: 1200,
    url: "https://example.com/hydraglow",
    sku: "HG-SERUM-30",
    specs: "容量：30ml\n成分：玻尿酸、維他命 B5、菸鹼醯胺\n膚質：全膚質適用\n保存期限：24 個月",
    stock: 500,
  });

  const product3Id = nanoid();
  await db.insert(schema.products).values({
    id: product3Id,
    vendorId: vendor1Id,
    name: "BassBoost 耳機",
    description: "無線降噪耳機，音質卓越。搭載 40mm 驅動單體，主動降噪技術，30 小時續航。",
    category: "3C科技",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
    price: 3500,
    url: "https://example.com/bassboost",
    sku: "BB-ANC-X1",
    specs: "驅動單體：40mm\n降噪：主動降噪 ANC\n續航：30 小時\n藍牙：5.3\n重量：250g\n顏色：黑色、白色",
    stock: 80,
  });
  console.log("Created 3 products");

  // Collaborations
  const collab1Id = nanoid();
  await db.insert(schema.collaborations).values({
    id: collab1Id,
    vendorId: vendor1Id,
    productId: product1Id,
    title: "NeoWatch Pro Series 開箱推廣",
    description:
      "尋找科技類 KOL 合作，需要拍攝 1 支 Reel + 3 則限動，展示手錶功能與日常使用場景。",
    category: "3C科技",
    collaborationType: "fixedFee",
    platform: JSON.stringify(["Instagram", "YouTube"]),
    commissionRate: 0,
    fixedPayout: 850,
    deliverables: JSON.stringify(["1 Reel", "3 Stories"]),
    requirements: "粉絲數 10K+，科技相關內容創作者優先",
    maxKols: 5,
    startDate: new Date("2026-03-10"),
    endDate: new Date("2026-04-10"),
    status: "published",
  });

  const collab2Id = nanoid();
  await db.insert(schema.collaborations).values({
    id: collab2Id,
    vendorId: vendor2Id,
    productId: product2Id,
    title: "HydraGlow 精華液夏季推廣",
    description:
      "徵求美妝 KOL 合作，需要 2 篇 Grid Posts + Link in Bio，分享使用心得與保養步驟。",
    category: "美妝保養",
    collaborationType: "commission",
    platform: JSON.stringify(["Instagram", "TikTok"]),
    commissionRate: 0.15,
    fixedPayout: 200,
    deliverables: JSON.stringify(["2 Grid Posts", "Link in Bio"]),
    maxKols: 10,
    startDate: new Date("2026-03-15"),
    endDate: new Date("2026-05-15"),
    status: "published",
  });

  const collab3Id = nanoid();
  await db.insert(schema.collaborations).values({
    id: collab3Id,
    vendorId: vendor1Id,
    productId: product3Id,
    title: "BassBoost 耳機開箱評測",
    description:
      "尋找 KOL 拍攝耳機開箱影片，需展示降噪功能、音質比較和日常使用體驗。",
    category: "3C科技",
    collaborationType: "fixedFee",
    platform: JSON.stringify(["YouTube"]),
    commissionRate: 0,
    fixedPayout: 1200,
    deliverables: JSON.stringify(["1 Reel", "1 Grid Post"]),
    maxKols: 3,
    startDate: new Date("2026-03-20"),
    endDate: new Date("2026-04-20"),
    status: "published",
  });
  console.log("Created 3 collaborations");

  console.log("\nSeed completed successfully!");
  console.log("\nTest accounts (password: password123):");
  console.log("  Admin:   admin@kolmeet.com");
  console.log("  Vendor:  vendor1@test.com, vendor2@test.com");
  console.log("  KOL:     kol1@test.com, kol2@test.com");

  sqlite.close();
}

seed().catch(console.error);
