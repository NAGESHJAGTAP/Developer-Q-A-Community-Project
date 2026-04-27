import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { failure, success } from "@/lib/api";
import { moderateContent } from "@/lib/ai-moderation";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { checkPostingRateLimit } from "@/lib/rate-limit";
import { validateReplyPayload } from "@/lib/validators";
import AbuseLogModel from "@/models/AbuseLog";
import PostModel from "@/models/Post";
import ReplyModel from "@/models/Reply";
import UserModel from "@/models/User";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  if (!Types.ObjectId.isValid(params.id)) {
    return failure("Post not found.", 404);
  }

  await connectToDatabase();
  const replies = await ReplyModel.find({ postId: params.id, isFlagged: false })
    .sort({ createdAt: 1 })
    .populate("userId", "fullName username profilePicture")
    .lean();

  return success({ replies });
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);
  if (user.status === "blocked") return failure("Your account is blocked.", 403);

  const rateKey = `activity:user:${user._id}`;
  const activityCheck = await checkPostingRateLimit(rateKey);
  if (!activityCheck.allowed) {
    return failure("You are posting too fast. Please wait before submitting again.", 429);
  }

  await connectToDatabase();
  const post = await PostModel.findById(params.id);
  if (!post) return failure("Post not found.", 404);

  const body = await request.json();
  const payload = {
    content: body.content,
    images: Array.isArray(body.images) ? body.images.slice(0, 3) : [],
  };

  const validationErrors = validateReplyPayload(payload);
  if (validationErrors.length) {
    return failure(validationErrors[0]);
  }

  const moderation = await moderateContent(payload.content);

  const reply = await ReplyModel.create({
    postId: params.id,
    userId: user._id,
    parentReplyId: body.parentReplyId || null,
    content: payload.content,
    images: payload.images,
    isFlagged: moderation.is_abusive,
    flagReason: moderation.reason,
    moderationConfidence: moderation.confidence,
  });

  if (moderation.is_abusive) {
    const updatedUser = await UserModel.findByIdAndUpdate(
      user._id,
      { $inc: { abuseCount: 1 } },
      { new: true },
    );

    await AbuseLogModel.create({
      userId: user._id,
      contentType: "reply",
      contentId: reply._id,
      aiReason: moderation.reason,
      aiConfidence: moderation.confidence,
    });

    if (updatedUser) {
      const isBlocked = updatedUser.abuseCount >= 3;
      if (isBlocked) {
        updatedUser.status = "blocked";
        await updatedUser.save();
      }

      await createNotification({
        userId: updatedUser._id.toString(),
        message: isBlocked
          ? "Your account has been blocked due to repeated abusive content."
          : `Your reply was flagged for moderation: ${moderation.reason || "policy violation"}.`,
        type: isBlocked ? "blocked" : "warning",
      });
    }

    return success(
      {
        flagged: true,
        message: "Your reply was flagged by AI moderation and was not published publicly.",
      },
      { status: 201 },
    );
  }

  if (String(post.userId) !== String(user._id)) {
    await createNotification({
      userId: String(post.userId),
      message: `${user.fullName} replied to your post "${post.title}".`,
      type: "reply",
    });
  }

  return success({ reply }, { status: 201 });
}

