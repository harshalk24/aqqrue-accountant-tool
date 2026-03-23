import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedMockData } from "@/lib/mock-data";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2),
  firm: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["PARTNER", "MANAGER", "STAFF"]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json({ error: "Email already in use" }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: {
        name: data.name,
        firm: data.firm,
        email: data.email,
        password: data.password, // In prod: hash with bcrypt
        role: data.role,
      },
    });

    // Seed mock clients and data
    await seedMockData(user.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0].message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
