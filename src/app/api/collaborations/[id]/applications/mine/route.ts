import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { applications } from "@/lib/db/schema/collaborations";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { id } = await params;

  const application = await db.query.applications.findFirst({
    where: and(
      eq(applications.collaborationId, id),
      eq(applications.kolId, session.user.id)
    ),
  });

  return NextResponse.json({ application: application || null });
}
