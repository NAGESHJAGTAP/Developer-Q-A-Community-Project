import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE_BYTES, MAX_UPLOAD_IMAGES } from "@/lib/constants";

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validatePassword(password: string) {
  return /^(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);
}

export function validateUsername(username: string) {
  return /^[a-zA-Z0-9_]{3,20}$/.test(username);
}

export function validatePostPayload(payload: {
  title?: string;
  description?: string;
  tags?: string[];
  images?: string[];
}) {
  const errors: string[] = [];

  if (!payload.title || payload.title.trim().length < 10 || payload.title.trim().length > 200) {
    errors.push("Title must be between 10 and 200 characters.");
  }

  if (!payload.description || payload.description.trim().length < 20) {
    errors.push("Description must be at least 20 characters.");
  }

  if (!payload.tags || payload.tags.length < 1) {
    errors.push("At least one tag is required.");
  }

  if ((payload.images?.length ?? 0) > MAX_UPLOAD_IMAGES) {
    errors.push(`You can upload up to ${MAX_UPLOAD_IMAGES} images.`);
  }

  return errors;
}

export function validateReplyPayload(payload: { content?: string; images?: string[] }) {
  const errors: string[] = [];

  if (!payload.content || payload.content.trim().length < 2) {
    errors.push("Reply content is required.");
  }

  if ((payload.images?.length ?? 0) > MAX_UPLOAD_IMAGES) {
    errors.push(`You can upload up to ${MAX_UPLOAD_IMAGES} images.`);
  }

  return errors;
}

export function validateImageFile(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Unsupported image type.";
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image exceeds the 5 MB size limit.";
  }

  return null;
}

