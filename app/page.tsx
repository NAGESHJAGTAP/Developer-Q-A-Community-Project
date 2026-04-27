import { ArrowRight, Flame, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Pagination } from "@/components/pagination";
import { PostCard } from "@/components/post-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPostsFeed } from "@/lib/server-data";

export default async function HomePage({
  searchParams,
}: {
  searchParams: {
    page?: string;
    tag?: string;
    sort?: string;
    q?: string;
  };
}) {
  const page = Number(searchParams.page || "1");
  const tag = searchParams.tag;
  const sort = (searchParams.sort || "latest") as "latest" | "mostViewed" | "mostReplied";
  const q = searchParams.q;
  const feed = await getPostsFeed({ page, tag, sort, search: q });

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1.7fr_0.9fr]">
        <Card className="relative overflow-hidden bg-slate-950 text-white dark:border-slate-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.35),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(45,212,191,0.18),transparent_30%)]" />
          <div className="relative space-y-6">
            <Badge className="bg-white/10 text-white">Community knowledge, startup polish</Badge>
            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Ask sharper questions. Surface better answers. Moderate the noise with AI.
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-300">
                DevExchange combines a Stack Overflow-style workflow with smart rate limits, in-app notifications, and server-side AI moderation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/ask">
                <Button size="lg">
                  Ask a question
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="secondary" size="lg">
                  Join the community
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="bg-white/80 dark:bg-slate-950/90">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-sky-500/10 p-3 text-sky-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-950 dark:text-white">AI moderation</p>
                <p className="mt-1 text-sm text-slate-500">Every new post and reply is checked server-side for spam and abuse.</p>
              </div>
            </div>
          </Card>
          <Card className="bg-white/80 dark:bg-slate-950/90">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-amber-500/10 p-3 text-amber-500">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-950 dark:text-white">Fair rate limits</p>
                <p className="mt-1 text-sm text-slate-500">Login throttling and combined post/reply throttling protect the platform from abuse.</p>
              </div>
            </div>
          </Card>
          <Card className="bg-white/80 dark:bg-slate-950/90">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-teal-500/10 p-3 text-teal-500">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-slate-950 dark:text-white">Admin visibility</p>
                <p className="mt-1 text-sm text-slate-500">Track growth, flagged content, top tags, and active users from one dashboard.</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Latest developer questions</h2>
            <p className="mt-1 text-sm text-slate-500">
              {q ? `Showing search results for "${q}"` : "Browse the newest issues, ideas, and debugging threads."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Latest", value: "latest" },
              { label: "Most Viewed", value: "mostViewed" },
              { label: "Most Replied", value: "mostReplied" },
            ].map((option) => (
              <Link
                key={option.value}
                href={`/?sort=${option.value}${tag ? `&tag=${tag}` : ""}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              >
                <Button variant={sort === option.value ? "default" : "secondary"} size="sm">
                  {option.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>

        {feed.items.length ? (
          <div className="space-y-5">
            {feed.items.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No posts found"
            description="Try a different search term or be the first to ask a question in this topic."
            actionHref="/ask"
            actionLabel="Ask the first question"
          />
        )}

        <Pagination
          currentPage={feed.pagination.page}
          totalPages={feed.pagination.totalPages}
          makeHref={(nextPage) => {
            const params = new URLSearchParams();
            params.set("page", String(nextPage));
            if (tag) params.set("tag", tag);
            if (sort) params.set("sort", sort);
            if (q) params.set("q", q);
            return `/?${params.toString()}`;
          }}
        />
      </section>
    </div>
  );
}
