import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { getAdminStats } from "@/lib/server-data";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return failure("Forbidden", 403);
  }

  const stats = await getAdminStats();
  return success(stats);
}

