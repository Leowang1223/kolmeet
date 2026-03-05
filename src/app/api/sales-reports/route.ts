import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { salesReports, salesLineItems } from "@/lib/db/schema/sales";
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
      id: salesReports.id,
      collaborationId: salesReports.collaborationId,
      collaborationTitle: collaborations.title,
      vendorName: users.companyName,
      totalSalesAmount: salesReports.totalSalesAmount,
      status: salesReports.status,
      reportPeriodStart: salesReports.reportPeriodStart,
      reportPeriodEnd: salesReports.reportPeriodEnd,
      createdAt: salesReports.createdAt,
    })
    .from(salesReports)
    .leftJoin(collaborations, eq(salesReports.collaborationId, collaborations.id))
    .leftJoin(users, eq(salesReports.vendorId, users.id))
    .where(
      role === "vendor"
        ? eq(salesReports.vendorId, session.user.id)
        : undefined
    )
    .orderBy(desc(salesReports.createdAt));

  return NextResponse.json({ reports: results });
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
  const reportId = nanoid();

  await db.insert(salesReports).values({
    id: reportId,
    collaborationId: body.collaborationId,
    vendorId: session.user.id,
    reportPeriodStart: new Date(body.reportPeriodStart),
    reportPeriodEnd: new Date(body.reportPeriodEnd),
    totalSalesAmount: body.totalSalesAmount,
  });

  // Insert line items
  if (body.lineItems && Array.isArray(body.lineItems)) {
    for (const item of body.lineItems) {
      await db.insert(salesLineItems).values({
        id: nanoid(),
        salesReportId: reportId,
        trackingLinkId: item.trackingLinkId,
        kolId: item.kolId,
        orderCount: item.orderCount,
        salesAmount: item.salesAmount,
      });
    }
  }

  return NextResponse.json({ report: { id: reportId } }, { status: 201 });
}
