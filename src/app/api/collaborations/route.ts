import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq, desc, and, like, sql, gte, lte } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { collaborations } from "@/lib/db/schema/collaborations";
import { users } from "@/lib/db/schema/auth";
import { products } from "@/lib/db/schema/products";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  const searchParams = request.nextUrl.searchParams;
  const page = Number(searchParams.get("page") || "1");
  const limit = Number(searchParams.get("limit") || "9");
  const category = searchParams.get("category");
  const type = searchParams.get("type");
  const platform = searchParams.get("platform");
  const sort = searchParams.get("sort") || "newest";
  const offset = (page - 1) * limit;

  const conditions = [];

  if (role === "vendor") {
    conditions.push(eq(collaborations.vendorId, session.user.id));
  } else if (role === "kol") {
    conditions.push(eq(collaborations.status, "published"));
  }

  if (category) {
    conditions.push(eq(collaborations.category, category));
  }
  if (type) {
    conditions.push(eq(collaborations.collaborationType, type as "fixedFee" | "commission" | "barter"));
  }
  if (platform) {
    conditions.push(like(collaborations.platform, `%${platform}%`));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const orderBy =
    sort === "payout_high"
      ? desc(collaborations.fixedPayout)
      : sort === "ending_soon"
      ? collaborations.endDate
      : desc(collaborations.createdAt);

  const results = await db
    .select({
      id: collaborations.id,
      vendorId: collaborations.vendorId,
      productId: collaborations.productId,
      title: collaborations.title,
      description: collaborations.description,
      category: collaborations.category,
      collaborationType: collaborations.collaborationType,
      platform: collaborations.platform,
      commissionRate: collaborations.commissionRate,
      fixedPayout: collaborations.fixedPayout,
      deliverables: collaborations.deliverables,
      maxKols: collaborations.maxKols,
      startDate: collaborations.startDate,
      endDate: collaborations.endDate,
      status: collaborations.status,
      createdAt: collaborations.createdAt,
      vendorName: users.name,
      vendorCompany: users.companyName,
    })
    .from(collaborations)
    .leftJoin(users, eq(collaborations.vendorId, users.id))
    .where(where)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(collaborations)
    .where(where);

  const total = countResult[0]?.count || 0;

  return NextResponse.json({
    collaborations: results,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  if (role !== "vendor") {
    return NextResponse.json({ error: "權限不足" }, { status: 403 });
  }

  const body = await request.json();
  const id = nanoid();

  await db.insert(collaborations).values({
    id,
    vendorId: session.user.id,
    productId: body.productId || null,
    title: body.title,
    description: body.description,
    category: body.category,
    collaborationType: body.collaborationType,
    platform: JSON.stringify(body.platform || []),
    commissionRate: body.commissionRate || 0,
    fixedPayout: body.fixedPayout || null,
    budgetTotal: body.budgetTotal || null,
    deliverables: JSON.stringify(body.deliverables || []),
    requirements: body.requirements || null,
    maxKols: body.maxKols || 0,
    startDate: new Date(body.startDate),
    endDate: new Date(body.endDate),
    status: body.status || "draft",
  });

  return NextResponse.json({ collaboration: { id } }, { status: 201 });
}
