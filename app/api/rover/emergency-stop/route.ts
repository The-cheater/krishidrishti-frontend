import { NextResponse } from "next/server";
import { getActiveHardwareAdapter } from "@/lib/adapters/adapter-factory";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const reason = body.reason || "Operator triggered manual E-Stop";

    const adapter = await getActiveHardwareAdapter();
    const result = await adapter.triggerEmergencyStop();

    // Create an alert record
    const farm = await prisma.farm.findFirst();
    if (farm) {
      await prisma.alert.create({
        data: {
          farmId: farm.id,
          type: "safety",
          severity: "critical",
          title: "Rover Emergency Stop Triggered",
          message: `${reason}. Hardware adapter reported: ${result.message}`,
          isDemo: adapter.isDemo,
        },
      });
    }

    return NextResponse.json({
      success: result.success,
      emergencyStopExecuted: result.success,
      result,
      isDemo: adapter.isDemo,
    }, { status: result.success ? 200 : 502 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
