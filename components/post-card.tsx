import Link from "next/link";
import { Eye, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { extractExcerpt, formatRelativeTime } from "@/lib/utils";

type PostCardProps = {
  post: {
    _id: string;
    title: string;
    description: string;
    tags: string[];
    createdAt: string;
    viewCount: number;
    replyCount: number;
    author?: {
      fullName?: string;
      username?: string;
    };
  };
};

export function PostCard({ post }: PostCardProps) {
  return (
    <Card className="group overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_32px_90px_-50px_rgba(14,116,144,0.45)]">
      <div className="flex items-start justify-between gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
          <div>
            <Link href={`/posts/${post._id}`} className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {post.title}
            </Link>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
              {extractExcerpt(post.description)}
            </p>
          </div>
        </div>

        <div className="hidden min-w-[150px] rounded-3xl border border-slate-200/80 bg-slate-50/80 p-4 text-sm dark:border-slate-800 dark:bg-slate-900/70 lg:block">
          <p className="font-semibold text-slate-900 dark:text-white">
            {post.author?.fullName || post.author?.username || "Unknown"}
          </p>
          <p className="mt-1 text-slate-500">{formatRelativeTime(post.createdAt)}</p>
          <div className="mt-4 flex items-center gap-4 text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {post.viewCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              {post.replyCount}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

