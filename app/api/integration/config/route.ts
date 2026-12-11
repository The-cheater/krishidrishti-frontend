import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const allowedKeys = new Set([
  "connection_mode",
  "rpi_base_url",
  "rpi_device_id",
  "rpi_api_key",
  "esp32_base_url",
  "mqtt_broker_url",
  "mqtt_port",
  "mqtt_username",
  "mqtt_password",
  "mqtt_topic_prefix",
]);

const isSecretKey = (key: string) => key.endsWith("_password") || key.endsWith("_api_key");

export async function GET() {
  try {
    const configs = await prisma.integrationConfig.findMany();
    const configMap: Record<string, string> = {
      connection_mode: process.env.CONNECTION_MODE || "demo",
      rpi_base_url: process.env.RPI_BASE_URL || "http://192.168.1.100:8000",
      rpi_device_id: process.env.RPI_DEVICE_ID || "krishi-rover-01",
      rpi_api_key: process.env.RPI_API_KEY ? "********" : "",
      esp32_base_url: process.env.ESP32_BASE_URL || "http://192.168.4.1",
      mqtt_broker_url: process.env.MQTT_BROKER_URL || "mqtt://localhost",
      mqtt_port: process.env.MQTT_PORT || "1883",
      mqtt_username: process.env.MQTT_USERNAME || "",
      mqtt_password: process.env.MQTT_PASSWORD ? "********" : "",
      mqtt_topic_prefix: process.env.MQTT_TOPIC_PREFIX || "krishidrishti",
    };

    for (const c of configs) {
      if (!allowedKeys.has(c.key)) continue;
      if (isSecretKey(c.key)) {
        configMap[c.key] = c.value ? "********" : "";
      } else {
        configMap[c.key] = c.value;
      }
    }

    return NextResponse.json({ success: true, data: configMap });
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
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Expected a JSON object." }, { status: 400 });
    }
    const entries = Object.entries(body);

    for (const [key, value] of entries) {
      if (!allowedKeys.has(key)) {
        return NextResponse.json({ success: false, error: `Unsupported integration setting: ${key}.` }, { status: 400 });
      }
      if (typeof value !== "string" && typeof value !== "number") {
        return NextResponse.json({ success: false, error: `Integration setting ${key} must be text or a number.` }, { status: 400 });
      }
      if (key === "connection_mode" && !["demo", "lan", "esp32", "cloud"].includes(String(value))) {
        return NextResponse.json({ success: false, error: "Unsupported connection mode." }, { status: 400 });
      }
    }

    for (const [key, value] of entries) {
      if (isSecretKey(key) && value === "********") continue;
      await prisma.integrationConfig.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Integration configuration updated successfully.",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
