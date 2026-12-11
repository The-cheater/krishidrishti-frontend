import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { seedDatabase } from "@/lib/seed";

export async function GET() {
  try {
    await seedDatabase();
    const farms = await prisma.farm.findMany({
      include: {
        fields: {
          select: {
            id: true,
            name: true,
            crop: true,
            areaAcres: true,
            status: true,
          },
        },
        devices: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ success: true, data: farms });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, location, country, state, latitude, longitude } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Farm name is required." },
        { status: 400 }
      );
    }

    const farm = await prisma.farm.create({
      data: {
        name: name.trim(),
        location: location?.trim() || null,
        country: country?.trim() || null,
        state: state?.trim() || null,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
      },
    });

    return NextResponse.json({ success: true, data: farm }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
