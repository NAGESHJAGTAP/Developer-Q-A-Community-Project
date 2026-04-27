import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { createToken, hashPassword, setAuthCookie } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { validateEmail, validatePassword, validateUsername } from "@/lib/validators";
import UserModel from "@/models/User";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { fullName, username, email, password, profilePicture } = body;

  if (!fullName?.trim()) {
    return failure("Full name is required.");
  }

  if (!validateUsername(username || "")) {
    return failure("Username must be 3-20 characters and contain only letters, numbers, or underscores.");
  }

  if (!validateEmail(email || "")) {
    return failure("Please enter a valid email address.");
  }

  if (!validatePassword(password || "")) {
    return failure("Password must be at least 8 characters and include one uppercase letter and one number.");
  }

  await connectToDatabase();

  const existingUser = await UserModel.findOne({
    $or: [{ username: username.toLowerCase() }, { email: email.toLowerCase() }],
  });

  if (existingUser) {
    return failure("A user with that username or email already exists.");
  }

  const user = await UserModel.create({
    fullName: fullName.trim(),
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    passwordHash: await hashPassword(password),
    profilePicture: profilePicture || "",
  });

  const token = createToken({ userId: user._id.toString(), role: user.role }, true);
  setAuthCookie(token, true);

  return success({
    user: {
      id: user._id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
      status: user.status,
      profilePicture: user.profilePicture,
    },
  });
}

