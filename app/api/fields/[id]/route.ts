import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const field = await prisma.field.findUnique({
      where: { id },
      include: {
        samplingPoints: {
          include: {
            npkReadings: { take: 1, orderBy: { timestamp: "desc" } },
            irrigationReadings: { take: 1, orderBy: { timestamp: "desc" } },
            diseaseDetections: { take: 1, orderBy: { timestamp: "desc" } },
          },
        },
        npkReadings: { orderBy: { timestamp: "desc" }, take: 10 },
        irrigationReadings: { orderBy: { timestamp: "desc" }, take: 10 },
        diseaseDetections: { orderBy: { timestamp: "desc" }, take: 10 },
      },
    });

    if (!field) {
      return NextResponse.json(
        { success: false, error: "Field not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: field });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();

    const updated = await prisma.field.update({
      where: { id },
      data: {
        name: body.name?.trim(),
        crop: body.crop?.trim(),
        growthStage: body.growthStage?.trim(),
        areaAcres: body.areaAcres ? Number(body.areaAcres) : undefined,
        soilType: body.soilType?.trim(),
        irrigationType: body.irrigationType?.trim(),
        status: body.status,
        boundaryGeoJSON: body.boundaryGeoJSON
          ? typeof body.boundaryGeoJSON === "string"
            ? body.boundaryGeoJSON
            : JSON.stringify(body.boundaryGeoJSON)
          : undefined,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.field.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Field deleted successfully" });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
