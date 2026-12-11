import { NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";
import prisma from "@/lib/prisma";

export async function POST() {
  try {
    const farm = await seedDatabase();
    return NextResponse.json({
      success: true,
      message: "Database seeded successfully with demo farm, fields, sensors, and rover records.",
      farm,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    // Remove only records marked as demo
    await prisma.npkReading.deleteMany({ where: { isDemo: true } });
    await prisma.irrigationReading.deleteMany({ where: { isDemo: true } });
    await prisma.diseaseDetection.deleteMany({ where: { isDemo: true } });
    await prisma.alert.deleteMany({ where: { isDemo: true } });

    return NextResponse.json({
      success: true,
      message: "Cleaned all DEMO DATA records from the database.",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 }
    );
  }
}
