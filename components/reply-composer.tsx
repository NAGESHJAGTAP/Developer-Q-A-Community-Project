"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ReplyComposer({ postId }: { postId: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`/api/posts/${postId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, images }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to add reply.");
      }

      if (data.flagged) {
        toast.error(data.message);
      } else {
        toast.success("Reply posted.");
      }

      setContent("");
      setImages([]);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to add reply.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="Share the fix, explain the tradeoff, or ask a sharper follow-up."
      />
      <ImageUpload value={images} onChange={setImages} />
      <Button type="submit" disabled={submitting}>
        {submitting ? "Posting..." : "Post Reply"}
      </Button>
    </form>
  );
}

