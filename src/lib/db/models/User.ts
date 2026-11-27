import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUserPreferences {
  temperatureUnit: "C" | "F";
  theme: "light" | "dark" | "system";
  hapticFeedback: boolean;
  confirmPowerOff: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string;
  preferences: IUserPreferences;
  resetTokenHash?: string | null;
  resetTokenExpiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    avatar: { type: String, default: "" },
    preferences: {
      temperatureUnit: { type: String, enum: ["C", "F"], default: "C" },
      theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
      hapticFeedback: { type: Boolean, default: true },
      confirmPowerOff: { type: Boolean, default: false },
    },
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpiresAt: { type: Date, default: null, select: false },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

