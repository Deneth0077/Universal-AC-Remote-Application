import mongoose, { Schema, Document, Model } from "mongoose";
import type { ACModelFeatures } from "@/types/ac";

export interface IRemoteConfiguration extends Document {
  modelId: mongoose.Types.ObjectId;
  protocol: string;
  commandDefinitions: {
    irCarrierFrequencyHz?: number;
    protocolFamily: string;
    supportsStateFrame: boolean;
    wifiCapabilityMap?: Record<string, string>;
  };
  supportedFeatures: ACModelFeatures;
  verificationStatus: "verified" | "community_reported" | "unverified";
  createdAt: Date;
  updatedAt: Date;
}

const RemoteConfigurationSchema = new Schema<IRemoteConfiguration>(
  {
    modelId: {
      type: Schema.Types.ObjectId,
      ref: "ACModel",
      required: true,
      unique: true,
    },
    protocol: { type: String, required: true },
    commandDefinitions: {
      irCarrierFrequencyHz: { type: Number, default: 38000 },
      protocolFamily: { type: String, required: true },
      supportsStateFrame: { type: Boolean, default: true },
      wifiCapabilityMap: { type: Map, of: String, default: {} },
    },
    supportedFeatures: {
      modes: [{ type: String }],
      fanSpeeds: [{ type: String }],
      minTempC: { type: Number, default: 16 },
      maxTempC: { type: Number, default: 30 },
      swing: { type: Boolean, default: true },
      sleep: { type: Boolean, default: true },
      turbo: { type: Boolean, default: false },
      timer: { type: Boolean, default: true },
    },
    verificationStatus: {
      type: String,
      enum: ["verified", "community_reported", "unverified"],
      default: "community_reported",
    },
  },
  { timestamps: true }
);

export const RemoteConfiguration: Model<IRemoteConfiguration> =
  mongoose.models.RemoteConfiguration ||
  mongoose.model<IRemoteConfiguration>(
    "RemoteConfiguration",
    RemoteConfigurationSchema
  );

