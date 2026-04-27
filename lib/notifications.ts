import NotificationModel from "@/models/Notification";

export async function createNotification({
  userId,
  message,
  type,
}: {
  userId: string;
  message: string;
  type: "reply" | "warning" | "blocked" | "unblocked" | "system";
}) {
  return NotificationModel.create({
    userId,
    message,
    type,
  });
}

