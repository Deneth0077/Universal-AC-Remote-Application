import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongoose";
import { ACBrand } from "@/lib/db/models/ACBrand";
import { ACModel } from "@/lib/db/models/ACModel";
import { RemoteConfiguration } from "@/lib/db/models/RemoteConfiguration";
import { ensureSeeded } from "@/lib/db/seed";
import { handleApiError } from "@/lib/api/helpers";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    await connectDB();
    await ensureSeeded();

    const brand = mongoose.Types.ObjectId.isValid(slug)
      ? await ACBrand.findById(slug).lean()
      : await ACBrand.findOne({ slug: slug.toLowerCase() }).lean();

    if (!brand) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }

    const models = await ACModel.find({ brandId: brand._id })
      .sort({ modelName: 1 })
      .lean();

    const modelIds = models.map((m) => m._id);
    const configs = await RemoteConfiguration.find({
      modelId: { $in: modelIds },
    }).lean();

    const configByModel = new Map(
      configs.map((c) => [c.modelId.toString(), c])
    );

    const enrichedModels = models.map((m) => ({
      ...m,
      remoteConfiguration: configByModel.get(m._id.toString()) || null,
    }));

    return NextResponse.json({ brand, models: enrichedModels });
  } catch (err) {
    return handleApiError(err);
  }
}

