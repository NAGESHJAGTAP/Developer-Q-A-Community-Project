"use client";

import Image from "next/image";
import { ChangeEvent, useState } from "react";
import toast from "react-hot-toast";
import { UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { validateImageFile } from "@/lib/validators";

export function ImageUpload({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    if (value.length + files.length > 3) {
      toast.error("You can upload up to 3 images.");
      return;
    }

    setUploading(true);

    try {
      const signatureResponse = await fetch("/api/upload/signature");
      if (!signatureResponse.ok) {
        const data = await signatureResponse.json();
        throw new Error(data.error || "Image uploads are unavailable.");
      }

      const signatureData = await signatureResponse.json();
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const validationMessage = validateImageFile(file);
        if (validationMessage) {
          throw new Error(validationMessage);
        }

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", signatureData.apiKey);
        formData.append("timestamp", String(signatureData.timestamp));
        formData.append("signature", signatureData.signature);
        formData.append("folder", signatureData.folder);

        const uploadResponse = await fetch(
          `https://api.cloudinary.com/v1_1/${signatureData.cloudName}/image/upload`,
          {
            method: "POST",
            body: formData,
          },
        );

        const uploadData = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadData.error?.message || "Image upload failed.");
        }

        uploadedUrls.push(uploadData.secure_url);
      }

      onChange([...value, ...uploadedUrls].slice(0, 3));
      toast.success("Images uploaded successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        Supporting screenshots
      </label>
      <Card className="border-dashed">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 py-8 text-center">
          <UploadCloud className="h-8 w-8 text-sky-500" />
          <div>
            <p className="font-medium text-slate-900 dark:text-white">
              {uploading ? "Uploading..." : "Upload up to 3 screenshots"}
            </p>
            <p className="text-sm text-slate-500">PNG, JPG, WEBP, GIF up to 5 MB each</p>
          </div>
          <input type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
        </label>
      </Card>

      {value.length ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {value.map((url) => (
            <div key={url} className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800">
              <Image src={url} alt="Upload preview" width={480} height={240} className="h-32 w-full object-cover" />
              <div className="p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() => onChange(value.filter((item) => item !== url))}
                >
                  <X className="mr-2 h-4 w-4" />
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
