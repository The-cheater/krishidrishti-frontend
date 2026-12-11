import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const fieldId = url.searchParams.get("fieldId");
    const samplingPointId = url.searchParams.get("samplingPointId");

    const where: Record<string, string> = {};
    if (fieldId) where.fieldId = fieldId;
    if (samplingPointId) where.samplingPointId = samplingPointId;

    const readings = await prisma.npkReading.findMany({
      where,
      include: {
        field: { select: { name: true, crop: true } },
        samplingPoint: { select: { label: true, latitude: true, longitude: true } },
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
        { success: false, error: "fieldId is required to associate soil readings with an exact field." },
        { status: 400 }
      );
    }

    const field = await prisma.field.findUnique({ where: { id: fieldId } });
    if (!field) {
      return NextResponse.json({ success: false, error: "Field not found" }, { status: 404 });
    }

    // Extract raw measurements
    const n = rawMeasurements?.nitrogenPpm !== undefined ? Number(rawMeasurements.nitrogenPpm) : null;
    const p = rawMeasurements?.phosphorusPpm !== undefined ? Number(rawMeasurements.phosphorusPpm) : null;
    const k = rawMeasurements?.potassiumPpm !== undefined ? Number(rawMeasurements.potassiumPpm) : null;
    const ph = rawMeasurements?.ph !== undefined ? Number(rawMeasurements.ph) : null;
    const moisture = rawMeasurements?.soilMoisturePercent !== undefined ? Number(rawMeasurements.soilMoisturePercent) : null;
    const temp = rawMeasurements?.soilTemperatureCelsius !== undefined ? Number(rawMeasurements.soilTemperatureCelsius) : null;

    // Separate predictions
    const predN = predictions?.predictedNitrogenPpm !== undefined ? Number(predictions.predictedNitrogenPpm) : null;
    const predP = predictions?.predictedPhosphorusPpm !== undefined ? Number(predictions.predictedPhosphorusPpm) : null;
    const predK = predictions?.predictedPotassiumPpm !== undefined ? Number(predictions.predictedPotassiumPpm) : null;
    
    // Compute farmer recommendation if not provided by ML
    let fertilizerNeeded = predictions?.fertilizerRequired ?? false;
    let fertilizerType = predictions?.recommendedFertilizerType ?? "None";
    let fertilizerAmountKg = predictions?.recommendedAmountKgPerAcre ?? 0;

    if (n !== null && n < 35 && predictions?.fertilizerRequired === undefined) {
      fertilizerNeeded = true;
      fertilizerType = "Urea / Nitrogen Blend";
      fertilizerAmountKg = Math.round((45 - n) * 1.2);
    }

    const reading = await prisma.npkReading.create({
      data: {
        fieldId,
        samplingPointId: samplingPointId || null,
        deviceId: deviceId || null,
        source,
        nitrogen: n,
        phosphorus: p,
        potassium: k,
        ph,
        soilMoisture: moisture,
        soilTemperature: temp,
        predictedNitrogen: predN,
        predictedPhosphorus: predP,
        predictedPotassium: predK,
        fertilizerNeeded,
        fertilizerType,
        fertilizerAmountKg,
        predictionConfidence: predictions?.modelConfidence ?? (isDemo ? 0.88 : 0.95),
        predictionModelVersion: predictions?.modelVersion ?? "kd-soil-v1",
        isDemo: Boolean(isDemo),
      },
    });

    return NextResponse.json({ success: true, data: reading }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
