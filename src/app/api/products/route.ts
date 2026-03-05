import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { eq, and, like, asc, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema/products";
import { productSchema } from "@/lib/validations/product";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const role = (session.user as { role: string }).role;
  if (role !== "vendor") {
    return NextResponse.json({ error: "權限不足" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search");
  const category = searchParams.get("category");
  const active = searchParams.get("active"); // "true" | "false" | null (all)
  const sort = searchParams.get("sort") || "newest"; // newest, oldest, price_asc, price_desc, name

  const conditions = [eq(products.vendorId, session.user.id)];

  if (category) {
    conditions.push(eq(products.category, category));
  }
  if (active === "true") {
    conditions.push(eq(products.isActive, true));
  } else if (active === "false") {
    conditions.push(eq(products.isActive, false));
  }

  let query = db
    .select()
    .from(products)
    .where(and(...conditions));

  if (search) {
    query = db
      .select()
      .from(products)
      .where(
        and(
          ...conditions,
          like(products.name, `%${search}%`)
        )
      );
  }

  const sortMap = {
    newest: desc(products.createdAt),
    oldest: asc(products.createdAt),
    price_asc: asc(products.price),
    price_desc: desc(products.price),
    name: asc(products.name),
  };

  const result = await query.orderBy(sortMap[sort as keyof typeof sortMap] || desc(products.createdAt));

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
  const result = productSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  const data = result.data;
  const id = nanoid();

  await db.insert(products).values({
    id,
    vendorId: session.user.id,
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
  });

  return NextResponse.json({ product: { id } }, { status: 201 });
}
