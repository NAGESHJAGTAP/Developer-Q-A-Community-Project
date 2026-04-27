import { PostComposer } from "@/components/post-composer";

export default function AskPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-sky-600">Ask with context</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white">Create a high-signal question</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
          Include the setup, what you expected, what happened instead, and any code or error output that narrows the problem.
        </p>
      </div>
      <PostComposer />
    </div>
  );
}

