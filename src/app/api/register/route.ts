import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { nanoid } from "nanoid";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema/auth";
import { registerVendorSchema, registerKolSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { role } = body;

    if (role !== "vendor" && role !== "kol") {
      return NextResponse.json({ error: "無效的角色" }, { status: 400 });
    }

    const schema = role === "vendor" ? registerVendorSchema : registerKolSchema;
    const result = schema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = result.data;

    const existing = await db.query.users.findFirst({
      where: eq(users.email, data.email),
    });

    if (existing) {
      return NextResponse.json(
        { error: "此 Email 已被註冊" },
        { status: 409 }
      );
    }

    const hashedPassword = await hash(data.password, 12);
    const id = nanoid();

    await db.insert(users).values({
      id,
      name: data.name,
      email: data.email,
      hashedPassword,
      role,
      phone: "phone" in data ? data.phone : undefined,
      companyName: role === "vendor" && "companyName" in data ? data.companyName : undefined,
      taxId: role === "vendor" && "taxId" in data ? data.taxId : undefined,
      bio: role === "kol" && "bio" in data ? data.bio : undefined,
      socialLinks: role === "kol" && "socialLinks" in data ? data.socialLinks : undefined,
    });

    return NextResponse.json({ success: true, userId: id }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "註冊失敗" }, { status: 500 });
  }
}
