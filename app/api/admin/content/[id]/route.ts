import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import AbuseLogModel from "@/models/AbuseLog";
import PostModel from "@/models/Post";
import ReplyModel from "@/models/Reply";

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return failure("Forbidden", 403);
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");

  await connectToDatabase();

  if (type === "reply") {
    await ReplyModel.findByIdAndDelete(params.id);
  } else {
    await PostModel.findByIdAndDelete(params.id);
  }

  await AbuseLogModel.updateMany({ contentId: params.id }, { dismissed: true });

  return success({ ok: true });
}

