import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { GUEST_SESSION, requireSession, verifyCsrfOrigin } from "@/lib/auth/session";
import { updateProfileSchema } from "@/lib/validations/auth";
import { handleApiError, parseJsonBody } from "@/lib/api/helpers";

const DEFAULT_PREFS = {
  temperatureUnit: "C" as const,
  theme: "system" as const,
  hapticFeedback: true,
  confirmPowerOff: false,
};

export async function GET() {
  try {
    const session = await requireSession();
    if (session.userId === GUEST_SESSION.userId) {
      return NextResponse.json({
        user: {
          id: GUEST_SESSION.userId,
          name: GUEST_SESSION.name,
          email: GUEST_SESSION.email,
          avatar: "",
          isGuest: true,
          preferences: DEFAULT_PREFS,
        },
      });
    }

    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar || "",
        isGuest: false,
        preferences: user.preferences,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    if (!verifyCsrfOrigin(request)) {
      return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    }

    const session = await requireSession();
    const body = await parseJsonBody(request);
    const parsed = updateProfileSchema.parse(body);

    if (session.userId === GUEST_SESSION.userId) {
      return NextResponse.json({
        user: {
          id: GUEST_SESSION.userId,
          name: parsed.name || GUEST_SESSION.name,
          email: GUEST_SESSION.email,
          avatar: parsed.avatar || "",
          isGuest: true,
          preferences: { ...DEFAULT_PREFS, ...parsed.preferences },
        },
      });
    }

    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (parsed.name !== undefined) user.name = parsed.name;
    if (parsed.avatar !== undefined) user.avatar = parsed.avatar;
    if (parsed.preferences) {
      user.preferences = {
        ...user.preferences,
        ...parsed.preferences,
      };
    }

    await user.save();

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        avatar: user.avatar || "",
        isGuest: false,
        preferences: user.preferences,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
