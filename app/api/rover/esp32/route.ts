import { NextResponse } from "next/server";
import { getActiveHardwareAdapter } from "@/lib/adapters/adapter-factory";
import { Esp32WifiAdapter } from "@/lib/adapters/esp32-wifi-adapter";

export async function GET(request: Request) {
  try {
    const adapter = await getActiveHardwareAdapter();
    if (!(adapter instanceof Esp32WifiAdapter)) {
      return NextResponse.json(
        { success: false, error: "Select ESP32 Wi-Fi mode in Integration Settings first." },
        { status: 409 }
      );
    }

    const url = new URL(request.url);
    const action = url.searchParams.get("action") || "state";
    if (!["state", "sensors", "wifi", "wifi-scan", "wifi-scan-results", "i2c", "air-test", "soil-test", "npk"].includes(action)) {
      return NextResponse.json({ success: false, error: "Unknown ESP32 read action." }, { status: 400 });
    }

    const data = await adapter.control(action, {
      start: url.searchParams.get("start") === "1",
    });
    return NextResponse.json({ success: true, data, isDemo: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}

export async function POST(request: Request) {
  try {
    const adapter = await getActiveHardwareAdapter();
    if (!(adapter instanceof Esp32WifiAdapter)) {
      return NextResponse.json(
        { success: false, error: "Select ESP32 Wi-Fi mode in Integration Settings first." },
        { status: 409 }
      );
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Expected a JSON object." }, { status: 400 });
    }

    const { action, ...input } = body as Record<string, unknown>;
    if (typeof action !== "string") {
      return NextResponse.json({ success: false, error: "Action is required." }, { status: 400 });
    }

    const data = await adapter.control(action, input);
    return NextResponse.json({ success: true, data, isDemo: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const status = /invalid|must be|unsupported|not supported/i.test(message) ? 400 : 502;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
