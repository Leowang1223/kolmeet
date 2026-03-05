import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema/products";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  if (role !== "vendor") {
    return NextResponse.json({ error: "權限不足" }, { status: 403 });
  }

  const result = await db
    .select()
    .from(products)
    .where(eq(products.vendorId, session.user.id));

  return NextResponse.json({ products: result });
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
  const { name, description, category, price, url } = body;

  if (!name || !category || price == null) {
    return NextResponse.json({ error: "請填寫必要欄位" }, { status: 400 });
  }

  const id = nanoid();
  await db.insert(products).values({
    id,
    vendorId: session.user.id,
    name,
    description: description || null,
    category,
    price: Number(price),
    url: url || null,
  });

  return NextResponse.json({ product: { id } }, { status: 201 });
}
