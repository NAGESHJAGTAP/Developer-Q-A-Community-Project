"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import toast from "react-hot-toast";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function PostComposer() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, tags, images }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create post.");
      }

      if (data.flagged) {
        toast.error(data.message);
        router.push("/profile");
        router.refresh();
        return;
      }

      toast.success("Your question is live.");
      router.push(`/posts/${data.post._id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create post.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-8">
      <form className="space-y-6" onSubmit={onSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Title</label>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Why does my Next.js route handler return 405 on POST?"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Share the problem, the code you tried, the error output, and what you expected."
          />
          <p className="text-xs text-slate-500">Markdown formatting is supported in a lightweight preview-friendly format.</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Tags</label>
          <Input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="nextjs, mongodb, typescript" />
        </div>

        <ImageUpload value={images} onChange={setImages} />

        <Button type="submit" disabled={submitting}>
          {submitting ? "Publishing..." : "Publish Question"}
        </Button>
      </form>
    </Card>
  );
}

