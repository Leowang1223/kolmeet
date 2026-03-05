import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { applications, collaborations } from "@/lib/db/schema/collaborations";
import { trackingLinks } from "@/lib/db/schema/tracking";
import { users } from "@/lib/db/schema/auth";
import { products } from "@/lib/db/schema/products";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { id } = await params;

  const results = await db
    .select({
      id: applications.id,
      collaborationId: applications.collaborationId,
      kolId: applications.kolId,
      message: applications.message,
      status: applications.status,
      reviewNote: applications.reviewNote,
      createdAt: applications.createdAt,
      kolName: users.name,
      kolBio: users.bio,
      kolCreditScore: users.creditScore,
    })
    .from(applications)
    .leftJoin(users, eq(applications.kolId, users.id))
    .where(eq(applications.collaborationId, id));

  return NextResponse.json({ applications: results });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  if (role !== "kol") {
    return NextResponse.json({ error: "只有 KOL 可以申請" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();

  // Check if already applied
  const existing = await db.query.applications.findFirst({
    where: and(
      eq(applications.collaborationId, id),
      eq(applications.kolId, session.user.id)
    ),
  });

  if (existing) {
    return NextResponse.json({ error: "您已經申請過此合作" }, { status: 409 });
  }

  const appId = nanoid();
  await db.insert(applications).values({
    id: appId,
    collaborationId: id,
    kolId: session.user.id,
    message: body.message || null,
  });

  return NextResponse.json({ application: { id: appId } }, { status: 201 });
}
