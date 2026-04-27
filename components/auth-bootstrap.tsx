"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/use-auth-store";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return <>{children}</>;
}

