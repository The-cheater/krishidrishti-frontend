import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  let baseUrl = process.env.RPI_BASE_URL || "http://192.168.1.100:8000";
  try {
    const cfg = await prisma.integrationConfig.findUnique({
      where: { key: "rpi_base_url" },
    });
    if (cfg?.value) baseUrl = cfg.value;
  } catch {
    // fallback to env
  }

  try {
    const target = `${baseUrl.replace(/\/$/, "")}/api/v1/camera/snapshot`;
    const res = await fetch(target, { cache: "no-store" });
    if (!res.ok) {
      return NextResponse.json({ error: "Camera unavailable" }, { status: 502 });
    }
    const buf = await res.arrayBuffer();
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json({ error: "Camera offline" }, { status: 503 });
  }
}
