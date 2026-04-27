import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import AbuseLogModel from "@/models/AbuseLog";

export async function PATCH(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return failure("Forbidden", 403);
  }

  await connectToDatabase();
  const item = await AbuseLogModel.findByIdAndUpdate(
    params.id,
    { dismissed: true },
    { new: true },
  );

  if (!item) {
    return failure("Flag not found.", 404);
  }

  return success({ item });
}

