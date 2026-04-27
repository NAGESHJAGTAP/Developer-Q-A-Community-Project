import { simpleMarkdownToHtml } from "@/lib/utils";

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div
      className="prose prose-slate max-w-none prose-headings:tracking-tight prose-a:text-sky-600 dark:prose-invert"
      dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(content) }}
    />
  );
}

