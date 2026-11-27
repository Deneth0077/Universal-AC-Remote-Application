import mongoose, { Schema, Document, Model } from "mongoose";
import type { ACState, ConnectionStatus, ControlMethod } from "@/types/ac";

export interface IUserDevice extends Document {
  userId: mongoose.Types.ObjectId;
  brandId: mongoose.Types.ObjectId;
  modelId: mongoose.Types.ObjectId;
  deviceName: string;
  room?: string;
  controlMethod: ControlMethod;
  connectionStatus: ConnectionStatus;
  configuration: {
    endpointUrl?: string;
    externalDeviceId?: string;
    encryptedApiToken?: string;
    irProtocolOverride?: string;
  };
  currentState: ACState;
  isFavorite: boolean;
  lastControlledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserDeviceSchema = new Schema<IUserDevice>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    brandId: {
      type: Schema.Types.ObjectId,
      ref: "ACBrand",
      required: true,
    },
    modelId: {
      type: Schema.Types.ObjectId,
      ref: "ACModel",
      required: true,
    },
    deviceName: { type: String, required: true, trim: true, maxlength: 60 },
    room: { type: String, trim: true, maxlength: 40, default: "Living Room" },
    controlMethod: {
      type: String,
      enum: [
        "android_ir_bridge",
        "wifi_smartthings",
        "wifi_sensibo",
        "wifi_webhook",
        "unconfigured",
      ],
      default: "unconfigured",
    },
    connectionStatus: {
      type: String,
      enum: [
        "connected",
        "disconnected",
        "bridge_required",
        "not_configured",
        "error",
      ],
      default: "not_configured",
    },
    configuration: {
      endpointUrl: { type: String, default: "" },
      externalDeviceId: { type: String, default: "" },
      encryptedApiToken: { type: String, default: "", select: false },
      irProtocolOverride: { type: String, default: "" },
    },
    currentState: {
      power: { type: Boolean, default: false },
      temperatureC: { type: Number, default: 24, min: 14, max: 32 },
      mode: {
        type: String,
        enum: ["cool", "heat", "dry", "fan", "auto"],
        default: "cool",
      },
      fanSpeed: {
        type: String,
        enum: ["auto", "low", "medium", "high", "turbo"],
        default: "auto",
      },
      swing: {
        type: String,
        enum: ["off", "vertical", "horizontal", "both"],
        default: "off",
      },
      sleep: { type: Boolean, default: false },
      turbo: { type: Boolean, default: false },
      timerMinutes: { type: Number, default: null },
    },
    isFavorite: { type: Boolean, default: false, index: true },
    lastControlledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UserDeviceSchema.index({ userId: 1, createdAt: -1 });

export const UserDevice: Model<IUserDevice> =
  mongoose.models.UserDevice ||
  mongoose.model<IUserDevice>("UserDevice", UserDeviceSchema);

