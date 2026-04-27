import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import NotificationModel from "@/models/Notification";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);

  await connectToDatabase();
  const [notifications, unreadCount] = await Promise.all([
    NotificationModel.find({ userId: user._id }).sort({ createdAt: -1 }).lean(),
    NotificationModel.countDocuments({ userId: user._id, isRead: false }),
  ]);

  return success({ notifications, unreadCount });
}

