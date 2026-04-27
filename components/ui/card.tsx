import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-slate-200/70 bg-white/95 p-6 shadow-[0_20px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/90",
        className,
      )}
    >
      {children}
    </div>
  );
}

