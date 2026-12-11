import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const devices = await prisma.device.findMany({
      include: {
        farm: { select: { name: true } },
      },
    });
    return NextResponse.json({ success: true, data: devices });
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
      farmId,
      deviceExternalId,
      name,
      type = "rover",
      connectionMode = "lan",
      apiBaseUrl,
      mqttTopicPrefix,
      firmwareVersion = "v1.0.0",
    } = body;

    if (!deviceExternalId || !name) {
      return NextResponse.json(
        { success: false, error: "deviceExternalId and name are required." },
        { status: 400 }
      );
    }

    let targetFarmId = farmId;
    if (!targetFarmId) {
      const f = await prisma.farm.findFirst();
      targetFarmId = f?.id;
    }

    if (!targetFarmId) {
      return NextResponse.json(
        { success: false, error: "Farm ID required." },
        { status: 400 }
      );
    }

    const device = await prisma.device.create({
      data: {
        farmId: targetFarmId,
        deviceExternalId: deviceExternalId.trim(),
        name: name.trim(),
        type,
        connectionMode,
        apiBaseUrl: apiBaseUrl?.trim() || null,
        mqttTopicPrefix: mqttTopicPrefix?.trim() || null,
        firmwareVersion,
        status: "offline",
      },
    });

    return NextResponse.json({ success: true, data: device }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
