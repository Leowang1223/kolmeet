import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { settlements } from "@/lib/db/schema/settlements";
import { collaborations } from "@/lib/db/schema/collaborations";
import { users } from "@/lib/db/schema/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;

  const results = await db
    .select({
      id: settlements.id,
      collaborationId: settlements.collaborationId,
      collaborationTitle: collaborations.title,
      kolId: settlements.kolId,
      kolName: users.name,
      totalSalesAmount: settlements.totalSalesAmount,
      commissionRate: settlements.commissionRate,
      grossCommission: settlements.grossCommission,
      platformFee: settlements.platformFee,
      netKolPayout: settlements.netKolPayout,
      status: settlements.status,
      paidAt: settlements.paidAt,
      createdAt: settlements.createdAt,
    })
    .from(settlements)
    .leftJoin(collaborations, eq(settlements.collaborationId, collaborations.id))
    .leftJoin(users, eq(settlements.kolId, users.id))
    .where(role === "kol" ? eq(settlements.kolId, session.user.id) : undefined)
    .orderBy(desc(settlements.createdAt));

  return NextResponse.json({ settlements: results });
}
