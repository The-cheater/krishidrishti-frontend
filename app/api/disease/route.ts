import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const fieldId = url.searchParams.get("fieldId");

    const where: Record<string, string> = {};
    if (fieldId) where.fieldId = fieldId;

    const detections = await prisma.diseaseDetection.findMany({
      where,
      include: {
        field: { select: { name: true, crop: true } },
        samplingPoint: { select: { label: true } },
      },
      orderBy: { timestamp: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, data: detections });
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
      source = "upload",
      imagePath,
      imageMetadata,
      diseaseName,
      diseaseClass = "fungal",
      confidence,
      severity = "moderate",
      affectedArea,
      treatmentRecommendation,
      predictionModelVersion = "kd-leaf-v1",
      latitude,
      longitude,
      isDemo = false,
    } = body;

    let targetFieldId = fieldId;
    if (!targetFieldId) {
      const f = await prisma.field.findFirst();
      targetFieldId = f?.id;
    }

    if (!targetFieldId) {
      return NextResponse.json(
        { success: false, error: "No field registered to link this disease detection to." },
        { status: 400 }
      );
    }

    const detection = await prisma.diseaseDetection.create({
      data: {
        fieldId: targetFieldId,
        samplingPointId: samplingPointId || null,
        deviceId: deviceId || null,
        source,
        imagePath: imagePath || "/images/leaf-placeholder.jpg",
        imageMetadata: imageMetadata ? JSON.stringify(imageMetadata) : null,
        diseaseName: diseaseName || "Early Blight",
        diseaseClass,
        confidence: confidence !== undefined ? Number(confidence) : 88.5,
        severity,
        affectedArea: affectedArea !== undefined ? Number(affectedArea) : 12.0,
        treatmentRecommendation:
          treatmentRecommendation ||
          "Prune lower infected leaves, apply preventative bio-fungicide, and prevent overhead water splash.",
        predictionModelVersion,
        latitude: latitude ? Number(latitude) : null,
        longitude: longitude ? Number(longitude) : null,
        isDemo: Boolean(isDemo),
      },
    });

    return NextResponse.json({ success: true, data: detection }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
