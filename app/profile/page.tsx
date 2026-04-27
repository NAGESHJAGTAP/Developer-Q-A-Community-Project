import { EmptyState } from "@/components/empty-state";
import { PostCard } from "@/components/post-card";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import NotificationModel from "@/models/Notification";
import PostModel from "@/models/Post";
import ReplyModel from "@/models/Reply";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  await connectToDatabase();

  const [posts, replies, notifications] = await Promise.all([
    PostModel.find({ userId: user._id, isFlagged: false }).sort({ createdAt: -1 }).lean(),
    ReplyModel.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5).lean(),
    NotificationModel.find({ userId: user._id }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return (
    <div className="space-y-8">
      <Card className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">Your profile</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">{user.fullName}</h1>
          <p className="mt-2 text-slate-500">@{user.username}</p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4 text-center">
            <p className="text-2xl font-semibold text-slate-950 dark:text-white">{posts.length}</p>
            <p className="text-sm text-slate-500">Posts</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-semibold text-slate-950 dark:text-white">{replies.length}</p>
            <p className="text-sm text-slate-500">Recent replies</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-2xl font-semibold text-slate-950 dark:text-white">{user.abuseCount || 0}</p>
            <p className="text-sm text-slate-500">Abuse count</p>
          </Card>
        </div>
      </Card>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Your questions</h2>
        {posts.length ? (
          posts.map((post: any) => (
            <PostCard
              key={post._id}
              post={{
                ...post,
                author: { fullName: user.fullName, username: user.username },
                replyCount: 0,
              }}
            />
          ))
        ) : (
          <EmptyState title="No posts yet" description="Your questions will appear here once you publish them." actionHref="/ask" actionLabel="Ask your first question" />
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h3 className="text-xl font-semibold text-slate-950 dark:text-white">Latest replies</h3>
          {replies.length ? (
            replies.map((reply: any) => (
              <div key={reply._id} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{reply.content}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">You have not replied to any posts yet.</p>
          )}
        </Card>

        <Card className="space-y-4">
          <h3 className="text-xl font-semibold text-slate-950 dark:text-white">Recent notifications</h3>
          {notifications.length ? (
            notifications.map((notification: any) => (
              <div key={notification._id} className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="text-sm text-slate-700 dark:text-slate-200">{notification.message}</p>
                  <p className="mt-1 text-xs text-slate-500">{new Date(notification.createdAt).toLocaleString()}</p>
                </div>
                {!notification.isRead ? <Badge>Unread</Badge> : null}
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">No notifications yet.</p>
          )}
        </Card>
      </section>
    </div>
  );
}

