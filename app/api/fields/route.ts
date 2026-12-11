import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { seedDatabase } from "@/lib/seed";

export async function GET(req: Request) {
  try {
    await seedDatabase();
    const url = new URL(req.url);
    const farmId = url.searchParams.get("farmId");

    const where = farmId ? { farmId } : {};

    const fields = await prisma.field.findMany({
      where,
      include: {
        samplingPoints: true,
        npkReadings: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
        irrigationReadings: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
        diseaseDetections: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const mapped = fields.map((f) => {
      const latestNpk = f.npkReadings[0];
      const latestIrrig = f.irrigationReadings[0];
      return {
        id: f.id,
        farmId: f.farmId,
        name: f.name,
        crop: f.crop || "Mixed crops",
        areaAcres: f.areaAcres,
        status: f.status,
        soilType: f.soilType || "Loamy",
        irrigationType: f.irrigationType || "Drip",
        boundaryGeoJSON: f.boundaryGeoJSON,
        latitude: f.latitude,
        longitude: f.longitude,
        samplingPointsCount: f.samplingPoints.length,
        moisture: latestIrrig ? latestIrrig.soilMoisture : (latestNpk?.soilMoisture || 55),
        nitrogen: latestNpk?.nitrogen ?? 40,
        phosphorus: latestNpk?.phosphorus ?? 25,
        potassium: latestNpk?.potassium ?? 175,
        latestDetection: f.diseaseDetections[0]?.diseaseName || null,
      };
    });

    return NextResponse.json({ success: true, data: mapped });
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
    const { farmId, name, crop, areaAcres, soilType, irrigationType, boundaryGeoJSON, latitude, longitude } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Field name is required." },
        { status: 400 }
      );
    }

    const area = Number(areaAcres);
    if (!Number.isFinite(area) || area <= 0) {
      return NextResponse.json(
        { success: false, error: "Growing area must be a valid positive number." },
        { status: 400 }
      );
    }

    // Default to the first farm if farmId is not specified
    let targetFarmId = farmId;
    if (!targetFarmId) {
      const defaultFarm = await prisma.farm.findFirst();
      if (!defaultFarm) {
        await seedDatabase();
        const f = await prisma.farm.findFirst();
        targetFarmId = f?.id;
      } else {
        targetFarmId = defaultFarm.id;
      }
    }

    // Check duplicate name
    const existing = await prisma.field.findFirst({
      where: {
        farmId: targetFarmId,
        name: { equals: name.trim() },
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A field with this name already exists on this farm." },
        { status: 409 }
      );
    }

    const newField = await prisma.field.create({
      data: {
        farmId: targetFarmId,
        name: name.trim(),
        crop: crop ? crop.trim() : "Unassigned",
        areaAcres: area,
        soilType: soilType?.trim() || "Loamy",
        irrigationType: irrigationType?.trim() || "Drip",
        boundaryGeoJSON: boundaryGeoJSON ? JSON.stringify(boundaryGeoJSON) : null,
        latitude: latitude ? Number(latitude) : 37.7749,
        longitude: longitude ? Number(longitude) : -122.4194,
        status: "healthy",
      },
    });

    // Automatically create a default sampling point for the new field
    await prisma.samplingPoint.create({
      data: {
        fieldId: newField.id,
        label: `${newField.name} - Point 1`,
        latitude: newField.latitude || 37.7749,
        longitude: newField.longitude || -122.4194,
        description: "Primary baseline sampling station",
      },
    });

    return NextResponse.json({ success: true, data: newField }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
