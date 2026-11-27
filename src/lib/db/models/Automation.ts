import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAutomation extends Document {
  userId: mongoose.Types.ObjectId;
  deviceId: mongoose.Types.ObjectId;
  automationName: string;
  schedule: {
    time: string;
    daysOfWeek: number[];
    timezone: string;
  };
  actions: {
    power: boolean;
    temperatureC?: number;
    mode?: string;
    fanSpeed?: string;
  };
  enabled: boolean;
  lastRunAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AutomationSchema = new Schema<IAutomation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    deviceId: {
      type: Schema.Types.ObjectId,
      ref: "UserDevice",
      required: true,
    },
    automationName: { type: String, required: true, trim: true, maxlength: 80 },
    schedule: {
      time: { type: String, required: true },
      daysOfWeek: [{ type: Number, min: 0, max: 6 }],
      timezone: { type: String, default: "UTC" },
    },
    actions: {
      power: { type: Boolean, required: true },
      temperatureC: { type: Number, min: 14, max: 32 },
      mode: { type: String, enum: ["cool", "heat", "dry", "fan", "auto"] },
      fanSpeed: { type: String, enum: ["auto", "low", "medium", "high", "turbo"] },
    },
    enabled: { type: Boolean, default: true },
    lastRunAt: { type: Date, default: null },
  },
  { timestamps: true }
);

AutomationSchema.index({ userId: 1, createdAt: -1 });

export const Automation: Model<IAutomation> =
  mongoose.models.Automation ||
  mongoose.model<IAutomation>("Automation", AutomationSchema);

