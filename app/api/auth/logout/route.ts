import { clearAuthCookie } from "@/lib/auth";
import { success } from "@/lib/api";

export async function POST() {
  clearAuthCookie();
  return success({ ok: true });
}

