import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const points = await prisma.samplingPoint.findMany({
      where: { fieldId: id },
      include: {
        npkReadings: { take: 1, orderBy: { timestamp: "desc" } },
        irrigationReadings: { take: 1, orderBy: { timestamp: "desc" } },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ success: true, data: points });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { label, latitude, longitude, description } = body;

    if (!label || !label.trim()) {
      return NextResponse.json(
        { success: false, error: "Sampling point label is required." },
        { status: 400 }
      );
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return NextResponse.json(
        { success: false, error: "Valid GPS latitude and longitude are required." },
        { status: 400 }
      );
    }

    const point = await prisma.samplingPoint.create({
      data: {
        fieldId: id,
        label: label.trim(),
        latitude: lat,
        longitude: lng,
        description: description?.trim() || null,
      },
    });

    return NextResponse.json({ success: true, data: point }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
