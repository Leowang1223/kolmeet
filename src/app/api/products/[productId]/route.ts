import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema/products";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { productId } = await params;

  const product = await db.query.products.findFirst({
    where: eq(products.id, productId),
  });

  if (!product) {
    return NextResponse.json({ error: "商品不存在" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { productId } = await params;
  const body = await request.json();
  const { name, description, category, price, url } = body;

  await db
    .update(products)
    .set({
      name,
      description: description || null,
      category,
      price: Number(price),
      url: url || null,
      updatedAt: new Date(),
    })
    .where(
      and(eq(products.id, productId), eq(products.vendorId, session.user.id))
    );

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { productId } = await params;

  await db
    .update(products)
    .set({ isActive: false, updatedAt: new Date() })
    .where(
      and(eq(products.id, productId), eq(products.vendorId, session.user.id))
    );

  return NextResponse.json({ success: true });
}
