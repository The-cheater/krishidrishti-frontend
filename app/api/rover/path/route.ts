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
    const res = await fetch(`${base}/api/v1/path/list`, { cache: "no-store" });
    if (!res.ok) return NextResponse.json({ success: false, paths: [] }, { status: 502 });
    const data = await res.json();
    return NextResponse.json({ success: true, paths: data.paths || [] });
  } catch {
    return NextResponse.json({ success: false, paths: [] }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const base = await getRpiBaseUrl();
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || "");

  if (action === "delete" && body.path_id) {
    try {
      const res = await fetch(`${base}/api/v1/path/${encodeURIComponent(String(body.path_id))}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      return NextResponse.json({ success: res.ok, ...data }, { status: res.ok ? 200 : 502 });
    } catch {
      return NextResponse.json({ success: false, error: "Rover offline" }, { status: 503 });
    }
  }

  const endpointMap: Record<string, string> = {
    start_record: "/api/v1/path/record/start",
    stop_record: "/api/v1/path/record/stop",
    replay: "/api/v1/path/replay",
    stop_replay: "/api/v1/path/stop",
  };
  const path = endpointMap[action];
  if (!path) {
    return NextResponse.json({ success: false, error: "Invalid path action" }, { status: 400 });
  }

  try {
    const res = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return NextResponse.json({ success: res.ok, ...data }, { status: res.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ success: false, error: "Rover offline" }, { status: 503 });
  }
}
