import { NextRequest } from "next/server";
import { success } from "@/lib/api";
import { getPostsFeed } from "@/lib/server-data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || "1");

  const results = await getPostsFeed({ page, search: q });
  return success(results);
}

