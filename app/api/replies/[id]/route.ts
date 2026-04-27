import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import ReplyModel from "@/models/Reply";

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);

  await connectToDatabase();
  const reply = await ReplyModel.findById(params.id);
  if (!reply) return failure("Reply not found.", 404);

  const isOwner = reply.userId.toString() === String(user._id);
  if (!isOwner && user.role !== "admin") {
    return failure("Forbidden", 403);
  }

  await reply.deleteOne();
  return success({ ok: true });
}

