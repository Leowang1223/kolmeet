import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { salesReports, salesLineItems } from "@/lib/db/schema/sales";
import { collaborations } from "@/lib/db/schema/collaborations";
import { settlements } from "@/lib/db/schema/settlements";
import { PLATFORM_FEE_RATE } from "@/lib/constants";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reportId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  if (role !== "admin") {
    return NextResponse.json({ error: "權限不足" }, { status: 403 });
  }

  const { reportId } = await params;
  const body = await request.json();
  const { status, adminNote } = body;

  // Update report status
  await db
    .update(salesReports)
    .set({
      status,
      adminNote: adminNote || null,
      reconciledAt: new Date(),
      reconciledBy: session.user.id,
      updatedAt: new Date(),
    })
    .where(eq(salesReports.id, reportId));

  // If verified, create settlement records
  if (status === "verified") {
    const report = await db.query.salesReports.findFirst({
      where: eq(salesReports.id, reportId),
    });

    if (report) {
      const collab = await db.query.collaborations.findFirst({
        where: eq(collaborations.id, report.collaborationId),
      });

      const lineItems = await db
        .select()
        .from(salesLineItems)
        .where(eq(salesLineItems.salesReportId, reportId));

      for (const item of lineItems) {
        const commissionRate = collab?.commissionRate || 0;
        const grossCommission = item.salesAmount * commissionRate;
        const platformFee = grossCommission * PLATFORM_FEE_RATE;
        const netKolPayout = grossCommission - platformFee;

        await db.insert(settlements).values({
          id: nanoid(),
          salesReportId: reportId,
          collaborationId: report.collaborationId,
          kolId: item.kolId,
          totalSalesAmount: item.salesAmount,
          commissionRate,
          grossCommission,
          platformFee,
          netKolPayout,
        });
      }
    }
  }

  return NextResponse.json({ success: true });
}
