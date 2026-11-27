import mongoose, { Schema, Document, Model } from "mongoose";
import type { ACModelFeatures } from "@/types/ac";

export interface IACModel extends Document {
  brandId: mongoose.Types.ObjectId;
  modelName: string;
  modelNumber: string;
  protocol: string;
  supportedFeatures: ACModelFeatures;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ACModelSchema = new Schema<IACModel>(
  {
    brandId: {
      type: Schema.Types.ObjectId,
      ref: "ACBrand",
      required: true,
      index: true,
    },
    modelName: { type: String, required: true, trim: true },
    modelNumber: { type: String, required: true, trim: true },
    protocol: { type: String, required: true },
    supportedFeatures: {
      modes: [
        {
          type: String,
          enum: ["cool", "heat", "dry", "fan", "auto"],
          required: true,
        },
      ],
      fanSpeeds: [
        {
          type: String,
          enum: ["auto", "low", "medium", "high", "turbo"],
          required: true,
        },
      ],
      minTempC: { type: Number, default: 16 },
      maxTempC: { type: Number, default: 30 },
      swing: { type: Boolean, default: true },
      sleep: { type: Boolean, default: true },
      turbo: { type: Boolean, default: false },
      timer: { type: Boolean, default: true },
    },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ACModelSchema.index({ brandId: 1, modelNumber: 1 }, { unique: true });

export const ACModel: Model<IACModel> =
  mongoose.models.ACModel || mongoose.model<IACModel>("ACModel", ACModelSchema);

