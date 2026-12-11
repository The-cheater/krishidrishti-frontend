import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  let baseUrl = process.env.RPI_BASE_URL || "http://192.168.1.100:8000";
  try {
    const cfg = await prisma.integrationConfig.findUnique({ where: { key: "rpi_base_url" } });
    if (cfg?.value) baseUrl = cfg.value;
  } catch {
    // fallback
  }

  try {
    const body = await req.json().catch(() => ({}));
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/v1/inference/leaf-disease`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      return NextResponse.json({ success: false, error: "Inference failed" }, { status: 502 });
    }
    const data = await res.json();
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ success: false, error: "Rover offline" }, { status: 503 });
  }
}
