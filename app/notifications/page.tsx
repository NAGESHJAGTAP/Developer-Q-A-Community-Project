import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import NotificationModel from "@/models/Notification";

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  await connectToDatabase();
  const notifications = await NotificationModel.find({ userId: user._id }).sort({ createdAt: -1 }).lean();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">Inbox</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">Notifications</h1>
      </div>

      {notifications.length ? (
        notifications.map((notification: any) => (
          <Card key={notification._id} className="flex items-start justify-between gap-4">
            <div>
              <p className="font-medium text-slate-950 dark:text-white">{notification.message}</p>
              <p className="mt-2 text-sm text-slate-500">{new Date(notification.createdAt).toLocaleString()}</p>
            </div>
            {!notification.isRead ? <Badge>Unread</Badge> : null}
          </Card>
        ))
      ) : (
        <EmptyState title="No notifications yet" description="Reply alerts, moderation warnings, and admin actions will appear here." />
      )}
    </div>
  );
}

