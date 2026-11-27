import mongoose, { Schema, Document, Model } from "mongoose";

export interface IACBrand extends Document {
  name: string;
  slug: string;
  logo: string;
  description: string;
  supportedProtocols: string[];
  supportedModels: mongoose.Types.ObjectId[];
  verificationNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const ACBrandSchema = new Schema<IACBrand>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    logo: { type: String, default: "" },
    description: { type: String, required: true },
    supportedProtocols: [{ type: String, required: true }],
    supportedModels: [{ type: Schema.Types.ObjectId, ref: "ACModel" }],
    verificationNote: { type: String, default: "" },
  },
  { timestamps: true }
);

export const ACBrand: Model<IACBrand> =
  mongoose.models.ACBrand || mongoose.model<IACBrand>("ACBrand", ACBrandSchema);

