
import mongoose, { Schema, Model } from "mongoose";

export interface ISensorReading {
  waterDistance: number;
  temperature: number;
  humidity: number;
  rainDetected: boolean;
  rainValue: number;
  status: "NORMAL" | "WARNING" | "DANGER" | "SENSOR_ERROR";
  createdAt?: Date;
  updatedAt?: Date;
}

const sensorReadingSchema = new Schema<ISensorReading>(
  {
    waterDistance: {
      type: Number,
      required: true,
    },
    temperature: {
      type: Number,
      required: true,
    },
    humidity: {
      type: Number,
      required: true,
    },
    rainDetected: {
      type: Boolean,
      required: true,
    },
    rainValue: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["NORMAL", "WARNING", "DANGER", "SENSOR_ERROR"],
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "sensor_readings",
  }
);

// Latest readings দ্রুত খুঁজে পেতে index
sensorReadingSchema.index({ createdAt: -1 });

const SensorReading: Model<ISensorReading> =
  mongoose.models.SensorReading ||
  mongoose.model<ISensorReading>(
    "SensorReading",
    sensorReadingSchema
  );

export default SensorReading;
