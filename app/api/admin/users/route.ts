import { NextRequest } from "next/server";
import { failure, success } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { getAdminUsers } from "@/lib/server-data";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return failure("Forbidden", 403);
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || undefined;
  const status = searchParams.get("status") || "all";
  const page = Number(searchParams.get("page") || "1");

  const result = await getAdminUsers({ query, status, page });
  return success(result);
}

