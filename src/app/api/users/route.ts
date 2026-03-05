import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  if (role !== "admin") {
    return NextResponse.json({ error: "權限不足" }, { status: 403 });
  }

  const result = await db.select({
    id: users.id,
    name: users.name,
    email: users.email,
    role: users.role,
    companyName: users.companyName,
    creditScore: users.creditScore,
    isActive: users.isActive,
    createdAt: users.createdAt,
  }).from(users);

  return NextResponse.json({ users: result });
}
