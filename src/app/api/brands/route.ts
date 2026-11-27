import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { ACBrand } from "@/lib/db/models/ACBrand";
import { ensureSeeded } from "@/lib/db/seed";
import { handleApiError } from "@/lib/api/helpers";

export async function GET(request: Request) {
  try {
    await connectDB();
    await ensureSeeded();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();

    const filter = q
      ? {
          $or: [
            { name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            {
              description: {
                $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                $options: "i",
              },
            },
          ],
        }
      : {};

    const brands = await ACBrand.find(filter).sort({ name: 1 }).lean();
    return NextResponse.json({ brands });
  } catch (err) {
    return handleApiError(err);
  }
}

