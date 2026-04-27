import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { isCloudinaryConfigured, signUploadParams } from "@/lib/cloudinary";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return failure("Unauthorized", 401);

  if (!isCloudinaryConfigured()) {
    return failure("Cloudinary is not configured.", 400);
  }

  const folder = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_FOLDER || "developer-qa";
  return success(signUploadParams(folder));
}
