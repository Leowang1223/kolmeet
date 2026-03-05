import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema/products";
import { productSchema } from "@/lib/validations/product";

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
  const result = productSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  const data = result.data;

  await db
    .update(products)
    .set({
      name: data.name,
      description: data.description || null,
      category: data.category,
      imageUrl: data.imageUrl || null,
      price: data.price,
      url: data.url,
      sku: data.sku || null,
      specs: data.specs || null,
      stock: data.stock ?? null,
      isActive: data.isActive,
      updatedAt: new Date(),
    })
    .where(
      and(eq(products.id, productId), eq(products.vendorId, session.user.id))
    );

  return NextResponse.json({ success: true });
}

// PATCH: toggle active or duplicate
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const { productId } = await params;
  const body = await request.json();
  const { action } = body;

  // Toggle active status
  if (action === "toggleActive") {
    const product = await db.query.products.findFirst({
      where: and(
        eq(products.id, productId),
        eq(products.vendorId, session.user.id)
      ),
    });

    if (!product) {
      return NextResponse.json({ error: "商品不存在" }, { status: 404 });
    }

    await db
      .update(products)
      .set({ isActive: !product.isActive, updatedAt: new Date() })
      .where(eq(products.id, productId));

    return NextResponse.json({ success: true, isActive: !product.isActive });
  }

  // Duplicate product
  if (action === "duplicate") {
    const product = await db.query.products.findFirst({
      where: and(
        eq(products.id, productId),
        eq(products.vendorId, session.user.id)
      ),
    });

    if (!product) {
      return NextResponse.json({ error: "商品不存在" }, { status: 404 });
    }

    const newId = nanoid();
    await db.insert(products).values({
      id: newId,
      vendorId: session.user.id,
      name: `${product.name} (複製)`,
      description: product.description,
      category: product.category,
      imageUrl: product.imageUrl,
      price: product.price,
      url: product.url,
      sku: product.sku ? `${product.sku}-copy` : null,
      specs: product.specs,
      stock: product.stock,
      isActive: false,
    });

    return NextResponse.json({ success: true, productId: newId }, { status: 201 });
  }

  return NextResponse.json({ error: "無效的操作" }, { status: 400 });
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
    .delete(products)
    .where(
      and(eq(products.id, productId), eq(products.vendorId, session.user.id))
    );

  return NextResponse.json({ success: true });
}
