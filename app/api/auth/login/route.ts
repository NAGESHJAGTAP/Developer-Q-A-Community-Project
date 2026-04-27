import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { clearRateLimit, checkLoginAttemptLimit } from "@/lib/rate-limit";
import { comparePassword, createToken, setAuthCookie } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { getClientIp } from "@/lib/utils";
import UserModel from "@/models/User";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const ip = getClientIp(request.headers);
  const email = String(body.email || "").toLowerCase();
  const rememberMe = Boolean(body.rememberMe);

  const ipRateKey = `login:ip:${ip}`;
  const emailRateKey = `login:email:${email}`;

  const [ipCheck, emailCheck] = await Promise.all([
    checkLoginAttemptLimit(ipRateKey),
    checkLoginAttemptLimit(emailRateKey),
  ]);

  if (!ipCheck.allowed || !emailCheck.allowed) {
    return failure("Too many failed login attempts. Please try again after 5 minutes.", 429);
  }

  await connectToDatabase();
  const user = await UserModel.findOne({ email });

  if (!user || !(await comparePassword(body.password || "", user.passwordHash))) {
    return failure("Invalid email or password.", 401);
  }

  if (user.status === "blocked") {
    return failure("Your account has been blocked. Please contact an administrator.", 403);
  }

  await Promise.all([
    clearRateLimit(ipRateKey, "login"),
    clearRateLimit(emailRateKey, "login"),
  ]);

  user.lastLoginAt = new Date();
  await user.save();

  const token = createToken({ userId: user._id.toString(), role: user.role }, rememberMe);
  setAuthCookie(token, rememberMe);

  return success({
    user: {
      id: user._id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      profilePicture: user.profilePicture,
      abuseCount: user.abuseCount,
    },
  });
}

