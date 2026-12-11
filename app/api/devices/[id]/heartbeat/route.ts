import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { batteryPercentage, currentCoordinates, status = "online" } = body;

    const device = await prisma.device.findFirst({
      where: {
        OR: [{ id }, { deviceExternalId: id }],
      },
    });

    if (!device) {
      return NextResponse.json(
        { success: false, error: "Device not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.device.update({
      where: { id: device.id },
      data: {
        lastHeartbeat: new Date(),
        batteryLevel: batteryPercentage ? Number(batteryPercentage) : undefined,
        status,
        lastLatitude: currentCoordinates?.latitude
          ? Number(currentCoordinates.latitude)
          : undefined,
        lastLongitude: currentCoordinates?.longitude
          ? Number(currentCoordinates.longitude)
          : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      acknowledgedAt: new Date().toISOString(),
      device: {
        id: updated.id,
        status: updated.status,
        battery: updated.batteryLevel,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
