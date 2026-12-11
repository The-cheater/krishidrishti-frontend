import { NextResponse } from "next/server";
import { getActiveHardwareAdapter } from "@/lib/adapters/adapter-factory";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const adapter = await getActiveHardwareAdapter();
    const telemetry = await adapter.getTelemetry();
    const heartbeat = await adapter.getHeartbeat();
    const connectionState = await adapter.getConnectionState();

    return NextResponse.json({
      success: true,
      adapterId: adapter.id,
      adapter: adapter.name,
      connectionState,
      isDemo: adapter.isDemo,
      telemetry,
      heartbeat,
    });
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
    const { deviceId, coordinates, battery, motors, safety, isDemo } = body;

    // Update device in DB if found
    if (deviceId) {
      await prisma.device.updateMany({
        where: { deviceExternalId: deviceId },
        data: {
          lastLatitude: coordinates?.latitude,
          lastLongitude: coordinates?.longitude,
          batteryLevel: battery?.percentage,
          lastHeartbeat: new Date(),
          status: safety?.emergencyStopTriggered ? "emergency_stop" : "online",
        },
      });
    }

    return NextResponse.json({
      success: true,
      receivedAt: new Date().toISOString(),
      isDemo: Boolean(isDemo),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
