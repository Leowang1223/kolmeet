import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { applications, collaborations } from "@/lib/db/schema/collaborations";
import { trackingLinks } from "@/lib/db/schema/tracking";
import { products } from "@/lib/db/schema/products";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; applicationId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { id, applicationId } = await params;
  const body = await request.json();
  const { status, reviewNote, purchaseUrl, discountCode } = body;

  if (!["approved", "rejected"].includes(status)) {
    return NextResponse.json({ error: "無效的狀態" }, { status: 400 });
  }

  // Verify the collaboration belongs to this vendor
  const collab = await db.query.collaborations.findFirst({
    where: and(
      eq(collaborations.id, id),
      eq(collaborations.vendorId, session.user.id)
    ),
  });

  if (!collab) {
    return NextResponse.json({ error: "合作案不存在" }, { status: 404 });
  }

  // Update application status
  await db
    .update(applications)
    .set({
      status,
      reviewNote: reviewNote || null,
      reviewedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(applications.id, applicationId));

  // If approved, generate tracking link with vendor-provided purchase URL / discount code
  if (status === "approved") {
    const app = await db.query.applications.findFirst({
      where: eq(applications.id, applicationId),
    });

    if (app) {
      // Use vendor-provided purchaseUrl, or fall back to product URL
      let targetUrl = purchaseUrl || "";
      if (!targetUrl && collab.productId) {
        const product = await db.query.products.findFirst({
          where: eq(products.id, collab.productId),
        });
        if (product?.url) {
          targetUrl = product.url;
        }
      }
      if (!targetUrl) {
        targetUrl = "https://example.com";
      }

      const code = nanoid(8);
      const trackingUrl = `${targetUrl}${targetUrl.includes("?") ? "&" : "?"}utm_source=kolmeet&utm_medium=kol&utm_campaign=${id}&utm_content=${app.kolId}`;

      await db.insert(trackingLinks).values({
        id: nanoid(),
        applicationId,
        collaborationId: id,
        kolId: app.kolId,
        code,
        targetUrl: trackingUrl,
        discountCode: discountCode || null,
      });
    }
  }

  return NextResponse.json({ success: true });
}
