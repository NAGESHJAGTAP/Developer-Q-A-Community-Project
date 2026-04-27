import { ACTIVITY_LIMIT, LOGIN_LIMIT } from "@/lib/constants";
import RateLimitModel from "@/models/RateLimit";

type RateLimitAction = "login" | "post_reply";

export async function checkRateLimit({
  key,
  action,
  maxCount,
  windowMs,
  blockMs,
}: {
  key: string;
  action: RateLimitAction;
  maxCount: number;
  windowMs: number;
  blockMs?: number;
}) {
  const now = new Date();
  const tracker = await RateLimitModel.findOne({ key, actionType: action });

  if (!tracker) {
    await RateLimitModel.create({
      key,
      actionType: action,
      count: 1,
      windowStart: now,
      blockedUntil: null,
    });
    return { allowed: true, remaining: maxCount - 1 };
  }

  if (tracker.blockedUntil && tracker.blockedUntil > now) {
    return {
      allowed: false,
      blockedUntil: tracker.blockedUntil,
      remaining: 0,
    };
  }

  const windowAge = now.getTime() - tracker.windowStart.getTime();
  if (windowAge > windowMs) {
    tracker.count = 1;
    tracker.windowStart = now;
    tracker.blockedUntil = null;
    await tracker.save();
    return { allowed: true, remaining: maxCount - 1 };
  }

  tracker.count += 1;

  if (tracker.count >= maxCount && blockMs) {
    tracker.blockedUntil = new Date(now.getTime() + blockMs);
  }

  await tracker.save();

  if (tracker.count > maxCount || tracker.blockedUntil) {
    return {
      allowed: false,
      blockedUntil: tracker.blockedUntil,
      remaining: 0,
    };
  }

  return { allowed: true, remaining: Math.max(maxCount - tracker.count, 0) };
}

export async function checkLoginAttemptLimit(key: string) {
  return checkRateLimit({
    key,
    action: "login",
    maxCount: LOGIN_LIMIT.maxAttempts,
    windowMs: LOGIN_LIMIT.windowMs,
    blockMs: LOGIN_LIMIT.blockMs,
  });
}

export async function checkPostingRateLimit(key: string) {
  return checkRateLimit({
    key,
    action: "post_reply",
    maxCount: ACTIVITY_LIMIT.maxActions,
    windowMs: ACTIVITY_LIMIT.windowMs,
  });
}

export async function clearRateLimit(key: string, action: RateLimitAction) {
  await RateLimitModel.deleteOne({ key, actionType: action });
}

