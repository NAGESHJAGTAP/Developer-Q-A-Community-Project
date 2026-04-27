import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "secondary" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg";
};

export function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60",
        variant === "default" &&
          "bg-sky-500 px-5 py-2.5 text-white shadow-lg shadow-sky-500/25 hover:bg-sky-400",
        variant === "secondary" &&
          "border border-slate-200 bg-white px-5 py-2.5 text-slate-900 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-white dark:hover:bg-slate-900",
        variant === "ghost" &&
          "px-4 py-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900",
        variant === "destructive" &&
          "bg-rose-500 px-5 py-2.5 text-white hover:bg-rose-400",
        size === "sm" && "px-3 py-2 text-sm",
        size === "lg" && "px-6 py-3 text-base",
        className,
      )}
      {...props}
    />
  );
}

