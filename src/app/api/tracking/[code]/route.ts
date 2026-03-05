import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { trackingLinks, trackingClicks } from "@/lib/db/schema/tracking";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  const link = await db.query.trackingLinks.findFirst({
    where: eq(trackingLinks.code, code),
  });

  if (!link || !link.isActive) {
    return NextResponse.json({ error: "連結不存在或已失效" }, { status: 404 });
  }

  // Record click
  const headers = new Headers(request.headers);
  await db.insert(trackingClicks).values({
    id: nanoid(),
    trackingLinkId: link.id,
    ipAddress: headers.get("x-forwarded-for")?.split(",")[0] || null,
    userAgent: headers.get("user-agent") || null,
    referer: headers.get("referer") || null,
  });

  // Redirect to target URL
  return NextResponse.redirect(link.targetUrl, 302);
}
