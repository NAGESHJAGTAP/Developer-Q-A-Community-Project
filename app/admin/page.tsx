import { redirect } from "next/navigation";
import { AdminCharts } from "@/components/admin-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { getAdminStats, getAdminUsers, getFlaggedContent } from "@/lib/server-data";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/");
  }

  const [stats, users, flagged] = await Promise.all([
    getAdminStats(),
    getAdminUsers({ page: 1, status: "all" }),
    getFlaggedContent(),
  ]);

  const statCards = [
    { label: "Users", value: stats.totals.totalUsers },
    { label: "Posts", value: stats.totals.totalPosts },
    { label: "Replies", value: stats.totals.totalReplies },
    { label: "Flagged", value: stats.totals.flaggedContent },
    { label: "Blocked", value: stats.totals.blockedUsers },
    { label: "Active (7d)", value: stats.totals.activeUsers },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-rose-600">Admin control center</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">Platform analytics and moderation</h1>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {statCards.map((card) => (
          <Card key={card.label} className="p-5">
            <p className="text-sm text-slate-500">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">{card.value}</p>
          </Card>
        ))}
      </section>

      <Card className="grid gap-4 md:grid-cols-3">
        <div>
          <p className="text-sm text-slate-500">Posts today</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{stats.production.today}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Posts this week</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{stats.production.week}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Posts this month</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">{stats.production.month}</p>
        </div>
      </Card>

      <AdminCharts posts={stats.trends.posts} users={stats.trends.users} abuse={stats.trends.abuse} />

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">User management</h2>
            <Badge>{users.pagination.total} total</Badge>
          </div>
          <div className="space-y-3">
            {users.items.map((user: any) => (
              <div key={user._id} className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-950 dark:text-white">
                    {user.fullName} <span className="text-sm font-normal text-slate-500">@{user.username}</span>
                  </p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={user.status === "blocked" ? "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" : ""}>
                    {user.status}
                  </Badge>
                  <span className="text-sm text-slate-500">Abuse: {user.abuseCount}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Flagged content</h2>
            <Badge>{flagged.length}</Badge>
          </div>
          <div className="space-y-3">
            {flagged.slice(0, 8).map((item: any) => (
              <div key={item._id} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-semibold text-slate-950 dark:text-white">
                    {item.userId?.fullName || item.userId?.username || "Unknown user"}
                  </p>
                  <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    {item.contentType}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-slate-500">Reason: {item.aiReason || "Policy violation"}</p>
                <p className="mt-1 text-sm text-slate-500">Confidence: {(item.aiConfidence * 100).toFixed(0)}%</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Top tags</h2>
          <div className="flex flex-wrap gap-2">
            {stats.topTags.map((tag) => (
              <Badge key={tag.tag}>
                {tag.tag} ({tag.count})
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Most active users</h2>
          <div className="space-y-3">
            {stats.mostActiveUsers.map((user: any) => (
              <div key={user._id} className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-950 dark:text-white">{user.fullName}</p>
                  <p className="text-sm text-slate-500">@{user.username}</p>
                </div>
                <Button variant="secondary" size="sm">
                  {user.activityCount} actions
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
