import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { collaborations } from "@/lib/db/schema/collaborations";
import { users } from "@/lib/db/schema/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { id } = await params;

  const result = await db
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
      budgetTotal: collaborations.budgetTotal,
      deliverables: collaborations.deliverables,
      requirements: collaborations.requirements,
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
    .where(eq(collaborations.id, id))
    .limit(1);

  if (result.length === 0) {
    return NextResponse.json({ error: "合作案不存在" }, { status: 404 });
  }

  return NextResponse.json({ collaboration: result[0] });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.category !== undefined) updates.category = body.category;
  if (body.collaborationType !== undefined) updates.collaborationType = body.collaborationType;
  if (body.platform !== undefined) updates.platform = JSON.stringify(body.platform);
  if (body.commissionRate !== undefined) updates.commissionRate = body.commissionRate;
  if (body.fixedPayout !== undefined) updates.fixedPayout = body.fixedPayout;
  if (body.deliverables !== undefined) updates.deliverables = JSON.stringify(body.deliverables);
  if (body.requirements !== undefined) updates.requirements = body.requirements;
  if (body.maxKols !== undefined) updates.maxKols = body.maxKols;
  if (body.startDate !== undefined) updates.startDate = new Date(body.startDate);
  if (body.endDate !== undefined) updates.endDate = new Date(body.endDate);
  if (body.status !== undefined) updates.status = body.status;

  await db
    .update(collaborations)
    .set(updates)
    .where(
      and(
        eq(collaborations.id, id),
        eq(collaborations.vendorId, session.user.id)
      )
    );

  return NextResponse.json({ success: true });
}
