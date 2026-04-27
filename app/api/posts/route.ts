import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { moderateContent } from "@/lib/ai-moderation";
import { connectToDatabase } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import { checkPostingRateLimit } from "@/lib/rate-limit";
import { getPostsFeed } from "@/lib/server-data";
import { getClientIp, parseTags } from "@/lib/utils";
import { validatePostPayload } from "@/lib/validators";
import AbuseLogModel from "@/models/AbuseLog";
import PostModel from "@/models/Post";
import UserModel from "@/models/User";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || "1");
  const tag = searchParams.get("tag") || undefined;
  const sort = (searchParams.get("sort") || "latest") as "latest" | "mostViewed" | "mostReplied";
  const search = searchParams.get("q") || undefined;

  const feed = await getPostsFeed({ page, tag, sort, search });
  return success(feed);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);
  if (user.status === "blocked") return failure("Your account is blocked.", 403);

  const rateKey = `activity:user:${user._id}`;
  const activityCheck = await checkPostingRateLimit(rateKey);
  if (!activityCheck.allowed) {
    return failure("You are posting too fast. Please wait before submitting again.", 429);
  }

  const body = await request.json();
  const tags = parseTags(body.tags || []);
  const payload = {
    title: body.title,
    description: body.description,
    tags,
    images: Array.isArray(body.images) ? body.images.slice(0, 3) : [],
  };

  const validationErrors = validatePostPayload(payload);
  if (validationErrors.length) {
    return failure(validationErrors[0]);
  }

  await connectToDatabase();

  const moderation = await moderateContent(`${payload.title}\n${payload.description}\n${payload.tags.join(", ")}`);

  const post = await PostModel.create({
    userId: user._id,
    ...payload,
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
      contentType: "post",
      contentId: post._id,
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
          : `Your post was flagged for moderation: ${moderation.reason || "policy violation"}.`,
        type: isBlocked ? "blocked" : "warning",
      });
    }

    return success(
      {
        flagged: true,
        message: "Your post was flagged by AI moderation and is hidden from the public feed.",
      },
      { status: 201 },
    );
  }

  return success({ post }, { status: 201 });
}

