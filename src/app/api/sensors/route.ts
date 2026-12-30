
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SensorReading from "@/models/sensor-reading";

export const runtime = "nodejs";

// =====================================
// GET: Fetch sensor readings
// =====================================

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const range = searchParams.get("range") ?? "24h";

    const rangeInMs: Record<string, number> = {
      "1h": 60 * 60 * 1000,
      "6h": 6 * 60 * 60 * 1000,
      "24h": 24 * 60 * 60 * 1000,
      "7d": 7 * 24 * 60 * 60 * 1000,
    };

    if (!rangeInMs[range]) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid history range",
        },
        { status: 400 }
      );
    }

    const startTime = new Date(Date.now() - rangeInMs[range]);

    // Get latest sensor reading
    const latest = await SensorReading.findOne()
      .sort({ createdAt: -1 })
      .lean();

    // Get history within selected range
    const readings = await SensorReading.find({
      createdAt: { $gte: startTime },
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    // Reverse for chronological chart display
    readings.reverse();

    return NextResponse.json({
      success: true,
      range,
      latest,
      readings,
      count: readings.length,
    });
  } catch (error) {
    console.error("Sensor GET API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch sensor data",
      },
      { status: 500 }
    );
  }
}

// =====================================
// POST: Receive sensor data from ESP32
// =====================================

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const {
      waterDistance,
      temperature,
      humidity,
      rainDetected,
      rainValue,
      status,
    } = body;

    // Validate required fields
    if (
      typeof waterDistance !== "number" ||
      !Number.isFinite(waterDistance) ||
      typeof temperature !== "number" ||
      !Number.isFinite(temperature) ||
      typeof humidity !== "number" ||
      !Number.isFinite(humidity) ||
      typeof rainDetected !== "boolean" ||
      typeof rainValue !== "number" ||
      !Number.isFinite(rainValue) ||
      typeof status !== "string" ||
      !["NORMAL", "WARNING", "DANGER", "SENSOR_ERROR"].includes(status)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid sensor data",
        },
        { status: 400 }
      );
    }

    const newReading = await SensorReading.create({
      waterDistance,
      temperature,
      humidity,
      rainDetected,
      rainValue,
      status: status as "NORMAL" | "WARNING" | "DANGER" | "SENSOR_ERROR",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Sensor data saved successfully",
        data: newReading,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Sensor POST API Error:", error);

    if (error instanceof Error) {
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    } else {
      console.error("Unknown error:", error);
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save sensor data",
      },
      { status: 500 }
    );
  }
}
