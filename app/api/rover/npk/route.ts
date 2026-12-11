import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

async function getRpiBaseUrl(): Promise<string> {
  let baseUrl = process.env.RPI_BASE_URL || "http://192.168.1.100:8000";
  try {
    const cfg = await prisma.integrationConfig.findUnique({ where: { key: "rpi_base_url" } });
    if (cfg?.value) baseUrl = cfg.value;
  } catch {
    // fallback
  }
  return baseUrl.replace(/\/$/, "");
}

export async function GET() {
  const base = await getRpiBaseUrl();
  try {
    const [npkRes, irrRes] = await Promise.all([
      fetch(`${base}/api/v1/sensors/npk`, { cache: "no-store" }),
      fetch(`${base}/api/v1/sensors/irrigation`, { cache: "no-store" }),
    ]);
    const npk = npkRes.ok ? await npkRes.json() : null;
    const irrigation = irrRes.ok ? await irrRes.json() : null;
    return NextResponse.json({ success: Boolean(npk), npk, irrigation });
  } catch {
    return NextResponse.json({ success: false, npk: null, irrigation: null }, { status: 503 });
  }
}
