"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { NotificationBell } from "@/components/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/use-auth-store";

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [query, setQuery] = useState(searchParams.get("q") || "");

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const url = query.trim() ? `/?q=${encodeURIComponent(query.trim())}` : "/";
    router.push(url);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white dark:bg-white dark:text-slate-950">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold tracking-tight text-slate-950 dark:text-white">DevExchange</p>
            <p className="text-xs text-slate-500">Ask better questions. Ship faster.</p>
          </div>
        </Link>

        <form onSubmit={onSearch} className="hidden flex-1 items-center gap-2 md:flex">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search posts, tags, or stack traces..."
              className="pl-11"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <>
              <NotificationBell />
              <Link href="/ask">
                <Button size="sm">Ask Question</Button>
              </Link>
              <Link href="/profile">
                <Button variant={pathname === "/profile" ? "default" : "secondary"} size="sm">
                  {user.fullName.split(" ")[0]}
                </Button>
              </Link>
              {user.role === "admin" ? (
                <Link href="/admin">
                  <Button variant="secondary" size="sm">
                    Admin
                  </Button>
                </Link>
              ) : null}
              <Button variant="ghost" size="sm" onClick={async () => {
                await logout();
                router.push("/login");
                router.refresh();
              }}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="secondary" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Create account</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

