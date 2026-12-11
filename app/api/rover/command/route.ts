import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getActiveHardwareAdapter } from "@/lib/adapters/adapter-factory";
import { RoverCommandContract } from "@/lib/types/contracts";

export async function GET() {
  try {
    const commands = await prisma.roverCommand.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return NextResponse.json({ success: true, data: commands });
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
      commandType,
      fieldId,
      destination,
      manualVector,
      servo,
      angle,
      waypoints,
      deviceId: reqDeviceId,
    } = body;

    const adapter = await getActiveHardwareAdapter();

    // Find device (optional on serverless/Vercel where SQLite may be unavailable)
    let device: { id: string; deviceExternalId: string } | null = null;
    try {
      device = await prisma.device.findFirst({
        where: reqDeviceId ? { deviceExternalId: reqDeviceId } : undefined,
      });
    } catch {
      device = null;
    }

    const deviceId = device ? device.id : "default-device";
    const externalDeviceId = device ? device.deviceExternalId : "krishi-rover-01";

    // Geofencing validation: check if destination falls within field boundaries if provided
    let geofencePassed = true;
    let geofenceNotice = "Destination inside boundary.";

    if (destination?.latitude && destination?.longitude && fieldId) {
      try {
        const field = await prisma.field.findUnique({ where: { id: fieldId } });
        if (field?.latitude && field?.longitude) {
          const dLat = Math.abs(destination.latitude - field.latitude);
          const dLng = Math.abs(destination.longitude - field.longitude);
          if (dLat > 0.05 || dLng > 0.05) {
            geofencePassed = false;
            geofenceNotice = `Destination (${destination.latitude}, ${destination.longitude}) exceeds registered boundary for ${field.name}.`;
          }
        }
      } catch {
        // Skip DB geofence lookup if SQLite is unavailable
      }
    }

    if (!geofencePassed) {
      return NextResponse.json(
        {
          success: false,
          error: `Geofence breach prevented: ${geofenceNotice}`,
          safetyViolation: true,
        },
        { status: 422 }
      );
    }

    const commandId = `cmd-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date();
    const expiry = new Date(now.getTime() + 10 * 60 * 1000); // 10 minute expiry

    // Safety rule: Actual motor execution disabled unless verified live hardware adapter is connected
    const executionDisabled = adapter.isDemo;

    const commandContract: RoverCommandContract = {
      version: "1.0",
      commandId,
      deviceId: externalDeviceId,
      commandType,
      payload: {
        destination,
        manualVector,
        servo,
        angle,
        waypoints,
      },
      issuedAt: now.toISOString(),
      expiresAt: expiry.toISOString(),
      executionDisabled,
      status: "PENDING",
    };

    // Forward command through adapter
    const adapterResult = await adapter.sendCommand(commandContract);

    // Save command record to database (only when a Device row exists)
    let savedCommand = null;
    if (device) {
      try {
        savedCommand = await prisma.roverCommand.create({
          data: {
            id: commandId,
            deviceId: device.id,
            commandType,
            payload: JSON.stringify(commandContract.payload),
            status: adapterResult.status || "SENT",
            sentAt: now,
            acknowledgedAt: adapterResult.acknowledged ? new Date() : null,
            expiresAt: expiry,
            errorMessage: adapterResult.success ? null : adapterResult.message,
          },
        });
      } catch {
        // Ignore DB logging failure so hardware command result is still returned
      }
    }

    return NextResponse.json({
      success: adapterResult.success,
      command: savedCommand,
      adapter: adapter.name,
      isDemo: adapter.isDemo,
      executionDisabled,
      message: adapterResult.message,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
