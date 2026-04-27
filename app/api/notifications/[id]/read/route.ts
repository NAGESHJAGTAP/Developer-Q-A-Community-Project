import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import NotificationModel from "@/models/Notification";

export async function PATCH(_: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);

  await connectToDatabase();
  const notification = await NotificationModel.findOneAndUpdate(
    { _id: params.id, userId: user._id },
    { isRead: true },
    { new: true },
  );

  if (!notification) return failure("Notification not found.", 404);
  return success({ notification });
}

