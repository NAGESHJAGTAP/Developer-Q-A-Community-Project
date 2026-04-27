import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { getPostById, incrementPostView } from "@/lib/server-data";
import PostModel from "@/models/Post";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  if (!Types.ObjectId.isValid(params.id)) {
    return failure("Post not found.", 404);
  }

  const post = await getPostById(params.id);
  if (!post || post.isFlagged) {
    return failure("Post not found.", 404);
  }

  await incrementPostView(params.id);
  return success({ post });
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);

  await connectToDatabase();
  const post = await PostModel.findById(params.id);

  if (!post) {
    return failure("Post not found.", 404);
  }

  const isOwner = post.userId.toString() === String(user._id);
  if (!isOwner && user.role !== "admin") {
    return failure("Forbidden", 403);
  }

  await post.deleteOne();
  return success({ ok: true });
}

