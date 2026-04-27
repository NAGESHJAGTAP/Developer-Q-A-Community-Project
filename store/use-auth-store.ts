"use client";

import { create } from "zustand";

type CurrentUser = {
  _id?: string;
  id?: string;
  fullName: string;
  username: string;
  email: string;
  role: "user" | "admin";
  status: "active" | "blocked";
  profilePicture?: string;
  abuseCount?: number;
};

type AuthState = {
  user: CurrentUser | null;
  loading: boolean;
  hydrate: () => Promise<void>;
  setUser: (user: CurrentUser | null) => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  hydrate: async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) {
        set({ user: null, loading: false });
        return;
      }

      const data = await response.json();
      set({ user: data.user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },
  setUser: (user) => set({ user }),
  logout: async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    set({ user: null });
  },
}));

