import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const fieldId = url.searchParams.get("fieldId");

    const where: Record<string, string> = {};
    if (fieldId) where.fieldId = fieldId;

    const readings = await prisma.irrigationReading.findMany({
      where,
      include: {
        field: { select: { name: true, crop: true } },
        samplingPoint: { select: { label: true } },
      },
      orderBy: { timestamp: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, data: readings });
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
    const {
      fieldId,
      samplingPointId,
      deviceId,
      source = "sensor",
      rawMeasurements,
      predictions,
      isDemo = false,
    } = body;

    if (!fieldId) {
      return NextResponse.json(
        { success: false, error: "fieldId is required." },
        { status: 400 }
      );
    }

    const moisture = Number(rawMeasurements?.soilMoisturePercent);
    if (!Number.isFinite(moisture)) {
      return NextResponse.json(
        { success: false, error: "soilMoisturePercent is required in rawMeasurements." },
        { status: 400 }
      );
    }

    const temp = rawMeasurements?.ambientTemperatureCelsius !== undefined
      ? Number(rawMeasurements.ambientTemperatureCelsius)
      : null;
    const humidity = rawMeasurements?.ambientHumidityPercent !== undefined
      ? Number(rawMeasurements.ambientHumidityPercent)
      : null;

    const irrigationNeeded = predictions?.irrigationRequired !== undefined
      ? Boolean(predictions.irrigationRequired)
      : moisture < 40;

    const optimalMoisture = predictions?.optimalMoisturePercent !== undefined
      ? Number(predictions.optimalMoisturePercent)
      : 55.0;

    const recommendation = predictions?.reasoning || (
      irrigationNeeded
        ? `Soil moisture at ${moisture.toFixed(1)}% is below optimal threshold. Irrigation cycle recommended.`
        : `Soil moisture at ${moisture.toFixed(1)}% is adequate.`
    );

    const reading = await prisma.irrigationReading.create({
      data: {
        fieldId,
        samplingPointId: samplingPointId || null,
        deviceId: deviceId || null,
        source,
        soilMoisture: moisture,
        temperature: temp,
        humidity,
        irrigationNeeded,
        predictedIrrigationNeeded: irrigationNeeded,
        predictedOptimalMoisture: optimalMoisture,
        predictionConfidence: predictions?.modelConfidence ?? (isDemo ? 0.90 : 0.96),
        predictionModelVersion: predictions?.modelVersion ?? "kd-irrig-v1",
        recommendation,
        isDemo: Boolean(isDemo),
      },
    });

    // If critical moisture, create an alert automatically
    if (moisture < 30) {
      const field = await prisma.field.findUnique({ where: { id: fieldId } });
      if (field) {
        await prisma.alert.create({
          data: {
            farmId: field.farmId,
            fieldId: field.id,
            deviceId: deviceId || null,
            type: "irrigation",
            severity: "warning",
            title: `Critical Soil Moisture Alert: ${field.name}`,
            message: `Capacitive reading recorded ${moisture.toFixed(1)}% moisture. Immediate irrigation suggested.`,
            isDemo: Boolean(isDemo),
          },
        });
      }
    }

    return NextResponse.json({ success: true, data: reading }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
