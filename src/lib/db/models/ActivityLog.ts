import mongoose, { Schema, Document, Model } from "mongoose";
import type { ExecutionStatus } from "@/types/ac";

export interface IActivityLog extends Document {
  userId: mongoose.Types.ObjectId;
  deviceId: mongoose.Types.ObjectId;
  action: string;
  command: Record<string, unknown>;
  timestamp: Date;
  executionStatus: ExecutionStatus;
  details?: string;
}

const ActivityLogSchema = new Schema<IActivityLog>({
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
    index: true,
  },
  action: { type: String, required: true },
  command: { type: Schema.Types.Mixed, required: true },
  timestamp: { type: Date, default: Date.now, index: true },
  executionStatus: {
    type: String,
    enum: ["dispatched", "failed", "unsupported_hardware", "not_configured"],
    required: true,
  },
  details: { type: String, default: "" },
});

ActivityLogSchema.index({ userId: 1, timestamp: -1 });

export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog ||
  mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

