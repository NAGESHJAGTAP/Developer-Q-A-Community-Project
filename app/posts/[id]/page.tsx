import Image from "next/image";
import { MessageSquare, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { MarkdownContent } from "@/components/markdown-content";
import { ReplyComposer } from "@/components/reply-composer";
import { formatRelativeTime } from "@/lib/utils";
import { getPostById, incrementPostView } from "@/lib/server-data";

export default async function PostDetailPage({ params }: { params: { id: string } }) {
  const post = await getPostById(params.id);

  if (!post || post.isFlagged) {
    return <EmptyState title="Post not found" description="This question may have been removed or is no longer available." />;
  }

  await incrementPostView(params.id);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Card className="space-y-6 p-8">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag: string) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
        <div>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">{post.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span>{post.author?.fullName || post.author?.username || "Unknown author"}</span>
            <span>{formatRelativeTime(post.createdAt)}</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {post.viewCount + 1} views
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              {post.replyCount} replies
            </span>
          </div>
        </div>
        <MarkdownContent content={post.description} />
        {post.images?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {post.images.map((image: string) => (
              <Image
                key={image}
                src={image}
                alt="Post attachment"
                width={1200}
                height={900}
                className="rounded-3xl border border-slate-200 object-cover dark:border-slate-800"
              />
            ))}
          </div>
        ) : null}
      </Card>

      <Card className="p-8">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">Share an answer</h2>
        <ReplyComposer postId={params.id} />
      </Card>

      <div className="space-y-4">
        {post.replies.length ? (
          post.replies.map((reply: any) => (
            <Card key={reply._id} className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-950 dark:text-white">
                    {reply.userId?.fullName || reply.userId?.username || "Community member"}
                  </p>
                  <p className="text-sm text-slate-500">{formatRelativeTime(reply.createdAt)}</p>
                </div>
              </div>
              <MarkdownContent content={reply.content} />
              {reply.images?.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {reply.images.map((image: string) => (
                    <Image
                      key={image}
                      src={image}
                      alt="Reply attachment"
                      width={1200}
                      height={900}
                      className="rounded-3xl border border-slate-200 object-cover dark:border-slate-800"
                    />
                  ))}
                </div>
              ) : null}
            </Card>
          ))
        ) : (
          <EmptyState title="No replies yet" description="Be the first to help answer this question." />
        )}
      </div>
    </div>
  );
}
