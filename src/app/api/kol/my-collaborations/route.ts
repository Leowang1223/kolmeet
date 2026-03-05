import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { applications, collaborations } from "@/lib/db/schema/collaborations";
import { users } from "@/lib/db/schema/auth";
import { trackingLinks, trackingClicks } from "@/lib/db/schema/tracking";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const results = await db
    .select({
      id: applications.id,
      collaborationId: applications.collaborationId,
      collaborationTitle: collaborations.title,
      vendorCompany: users.companyName,
      status: applications.status,
      trackingCode: trackingLinks.code,
      trackingUrl: trackingLinks.targetUrl,
      discountCode: trackingLinks.discountCode,
      clickCount: sql<number>`(
        SELECT COUNT(*) FROM tracking_clicks
        WHERE tracking_clicks.tracking_link_id = ${trackingLinks.id}
      )`.as("click_count"),
      createdAt: applications.createdAt,
    })
    .from(applications)
    .leftJoin(collaborations, eq(applications.collaborationId, collaborations.id))
    .leftJoin(users, eq(collaborations.vendorId, users.id))
    .leftJoin(trackingLinks, eq(applications.id, trackingLinks.applicationId))
    .where(eq(applications.kolId, session.user.id))
    .orderBy(applications.createdAt);

  return NextResponse.json({ collaborations: results });
}
