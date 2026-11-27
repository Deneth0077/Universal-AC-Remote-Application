import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { generateSecureToken, hashToken } from "@/lib/security/crypto";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getAppUrl } from "@/lib/env";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`forgot:${ip}`, 5, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await parseJsonBody(request);
    const parsed = forgotPasswordSchema.parse(body);

    await connectDB();

    const user = await User.findOne({ email: parsed.email });
    if (user) {
      const rawToken = generateSecureToken(32);
      const tokenHash = hashToken(rawToken);
      user.resetTokenHash = tokenHash;
      user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      const resetUrl = `${getAppUrl()}/reset-password?token=${rawToken}`;
      const webhookUrl = process.env.PASSWORD_RESET_WEBHOOK_URL;
      if (webhookUrl) {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email, resetUrl }),
        }).catch(() => {});
      } else if (process.env.NODE_ENV !== "production") {
        console.info(`[Dev Password Reset] ${user.email}: ${resetUrl}`);
      }
    }

    return NextResponse.json({
      message:
        "If an account matches that email, password reset instructions have been issued.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}

