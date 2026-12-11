import { NextResponse } from "next/server";
import { getActiveHardwareAdapter } from "@/lib/adapters/adapter-factory";

export async function GET() {
  try {
    const adapter = await getActiveHardwareAdapter();
    const state = await adapter.getConnectionState();
    const heartbeat = await adapter.getHeartbeat();

    return NextResponse.json({
      success: true,
      adapterId: adapter.id,
      adapterName: adapter.name,
      isDemo: adapter.isDemo,
      state, // "NOT_CONNECTED" | "DEMO_MODE" | "CONNECTED" | "OFFLINE" | "SYNCHRONIZING" | "ERROR"
      lastHeartbeat: heartbeat,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        state: "ERROR",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}
