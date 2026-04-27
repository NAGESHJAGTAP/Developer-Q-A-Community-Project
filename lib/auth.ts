import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import UserModel from "@/models/User";

const JWT_SECRET = process.env.JWT_SECRET as string | undefined;
const TOKEN_NAME = "devqa_token";

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured.");
}

export type AuthTokenPayload = {
  userId: string;
  role: "user" | "admin";
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function createToken(payload: AuthTokenPayload, rememberMe?: boolean) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: rememberMe ? "7d" : "1h",
  });
}

export function verifyToken(token: string) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.verify(token, JWT_SECRET) as unknown as AuthTokenPayload;
}

export function setAuthCookie(token: string, rememberMe?: boolean) {
  cookies().set(TOKEN_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: rememberMe ? 60 * 60 * 24 * 7 : 60 * 60,
  });
}

export function clearAuthCookie() {
  cookies().set(TOKEN_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function getTokenFromRequest(request: NextRequest) {
  return request.cookies.get(TOKEN_NAME)?.value;
}

export async function getCurrentUser() {
  const token = cookies().get(TOKEN_NAME)?.value;
  if (!token) return null;

  try {
    const payload = verifyToken(token);
    await connectToDatabase();
    return UserModel.findById(payload.userId).select("-passwordHash").lean();
  } catch {
    return null;
  }
}
