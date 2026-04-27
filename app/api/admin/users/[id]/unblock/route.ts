import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { createNotification } from "@/lib/notifications";
import UserModel from "@/models/User";

export async function PATCH(_: NextRequest, { params }: { params: { id: string } }) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== "admin") {
    return failure("Forbidden", 403);
  }

  await connectToDatabase();
  const user = await UserModel.findByIdAndUpdate(
    params.id,
    { status: "active" },
    { new: true },
  ).select("-passwordHash");

  if (!user) return failure("User not found.", 404);

  await createNotification({
    userId: user._id.toString(),
    message: "Your account has been unblocked by an administrator.",
    type: "unblocked",
  });

  return success({ user });
}

